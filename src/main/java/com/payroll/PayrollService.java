package com.payroll;
import java.math.*;
import java.time.*;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class PayrollService {
    private final EmployeeRepo employees;
    private final AttendanceRepo attendance;
    private final SlipRepo slips;

    PayrollService(EmployeeRepo e, AttendanceRepo a, SlipRepo s) { employees = e; attendance = a; slips = s; }

    static ResponseStatusException error(HttpStatus status, String msg) { return new ResponseStatusException(status, msg); }

    /** Monday to Saturday count as working days. */
    static long workingDays(LocalDate from, LocalDate to) {
        return from.datesUntil(to.plusDays(1)).filter(d -> d.getDayOfWeek() != DayOfWeek.SUNDAY).count();
    }

    /** Present and leave = 1 day (leave is paid), half-day = 0.5. Sundays are ignored. */
    double paidDays(Long id, LocalDate from, LocalDate to) {
        return attendance.findByEmployeeIdAndDateBetween(id, from, to).stream()
            .filter(a -> a.date.getDayOfWeek() != DayOfWeek.SUNDAY)
            .mapToDouble(a -> switch (a.status) { case PRESENT, LEAVE -> 1; case HALF_DAY -> 0.5; case ABSENT -> 0; })
            .sum();
    }

    static BigDecimal times(BigDecimal amount, double factor) {
        return amount.multiply(BigDecimal.valueOf(factor)).setScale(2, RoundingMode.HALF_UP);
    }

    static double incentiveRate(double ratio) { return ratio >= 0.9 ? 0.10 : ratio >= 0.75 ? 0.05 : 0; }

    @Transactional
    SalarySlip generate(Long employeeId, LocalDate from, LocalDate to, double overtimeHours, int orders,
                        BigDecimal hra, BigDecimal bonus, BigDecimal deductions) {
        for (BigDecimal v : new BigDecimal[] {hra, bonus, deductions})
            if (v != null && v.signum() < 0) throw error(HttpStatus.BAD_REQUEST, "Amounts cannot be negative");
        if (to.isBefore(from) || workingDays(from, to) == 0 || overtimeHours < 0 || orders < 0)
            throw error(HttpStatus.BAD_REQUEST, "Invalid period or values");
        // Row lock: two requests for the same employee cannot both pass the overlap check
        Employee e = employees.lockById(employeeId).orElseThrow(() -> error(HttpStatus.NOT_FOUND, "No such employee"));
        if (slips.existsByEmployeeIdAndStartDateLessThanEqualAndEndDateGreaterThanEqual(employeeId, to, from))
            throw error(HttpStatus.CONFLICT, "A slip already covers part of this period");

        double ratio = paidDays(employeeId, from, to) / workingDays(from, to);
        SalarySlip s = new SalarySlip();
        s.employee = e; s.startDate = from; s.endDate = to;
        s.overtimeHours = overtimeHours; s.orders = orders;
        s.rating = (int) Math.round(ratio * 10);
        // basicPay is monthly; a month is treated as 26 working days
        s.basic = times(e.basicPay, paidDays(employeeId, from, to) / 26);
        s.hra = hra != null ? hra : times(s.basic, 0.20); // blank means automatic
        s.bonus = bonus != null ? bonus : BigDecimal.ZERO;
        s.incentive = times(s.basic, incentiveRate(ratio));
        s.overtimePay = times(e.basicPay, overtimeHours * 1.5 / 208);
        s.orderPay = BigDecimal.valueOf(orders * 10L);
        s.deductions = deductions != null ? deductions : times(s.basic, 0.12);
        s.netSalary = s.basic.add(s.hra).add(s.bonus).add(s.incentive).add(s.overtimePay).add(s.orderPay).subtract(s.deductions);
        return slips.save(s);
    }

    /** Simple linear regression (least squares): x = slip number, y = net salary. */
    static double predict(List<Double> y) {
        int n = y.size();
        double meanX = (n - 1) / 2.0, meanY = y.stream().mapToDouble(v -> v).average().orElse(0);
        double top = 0, bottom = 0;
        for (int x = 0; x < n; x++) {
            top += (x - meanX) * (y.get(x) - meanY);
            bottom += (x - meanX) * (x - meanX);
        }
        double slope = bottom == 0 ? 0 : top / bottom;
        return Math.max(0, meanY + slope * (n - meanX));
    }

    /** Null when there are fewer than two slips. Assumes each slip is one month. */
    Double predictFor(Long employeeId) {
        var history = slips.findByEmployeeIdOrderByEndDateAsc(employeeId).stream().map(s -> s.netSalary.doubleValue()).toList();
        return history.size() < 2 ? null : predict(history);
    }
}
