package com.payroll;
import jakarta.validation.Valid;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class Api {
    private final EmployeeRepo employees;
    private final AttendanceRepo attendance;
    private final SlipRepo slips;
    private final PayrollService payroll;

    private final org.springframework.security.crypto.password.PasswordEncoder encoder;

    Api(org.springframework.security.crypto.password.PasswordEncoder enc, EmployeeRepo e, AttendanceRepo a, SlipRepo s, PayrollService p) { employees = e; attendance = a; slips = s; payroll = p; encoder = enc; }

    record Mark(Long employeeId, LocalDate date, Status status) {}
    record SlipRequest(Long employeeId, LocalDate from, LocalDate to, double overtimeHours, int orders,
                       BigDecimal hra, BigDecimal bonus, BigDecimal deductions) {}

    private Employee find(Long id) {
        return employees.findById(id).filter(e -> e.active)
            .orElseThrow(() -> PayrollService.error(HttpStatus.NOT_FOUND, "No such employee"));
    }

    // Employee CRUD
    @GetMapping("/employees") List<Employee> all() { return employees.findByActiveTrue(); }
    @GetMapping("/employees/{id}") Employee one(@PathVariable Long id) { return find(id); }
    @PostMapping("/employees") Employee add(@Valid @RequestBody Employee e) { if (e.password == null || e.password.isBlank()) throw PayrollService.error(HttpStatus.BAD_REQUEST, "Password is required");
        e.id = null; e.active = true; e.password = encoder.encode(e.password); return employees.save(e); }
    @PutMapping("/employees/{id}") Employee update(@PathVariable Long id, @Valid @RequestBody Employee e) {
        Employee old = find(id);
        e.password = e.password == null || e.password.isBlank() ? old.password : encoder.encode(e.password);
        e.id = id; e.active = true; return employees.save(e);
    }
    @DeleteMapping("/employees/{id}") void delete(@PathVariable Long id) { // soft delete keeps salary history
        Employee e = find(id); e.active = false; employees.save(e);
    }

    // Attendance: the same call marks or updates
    @PutMapping("/attendance") Attendance mark(@RequestBody Mark m) {
        Attendance a = attendance.findByEmployeeIdAndDate(m.employeeId(), m.date()).orElseGet(Attendance::new);
        a.employee = find(m.employeeId()); a.date = m.date(); a.status = m.status();
        return attendance.save(a);
    }
    @GetMapping("/attendance") List<Attendance> report(@RequestParam LocalDate date) { return attendance.findByDate(date); }
    @GetMapping("/employees/{id}/calendar") List<Attendance> calendar(@PathVariable Long id, @RequestParam YearMonth month) {
        return attendance.findByEmployeeIdAndDateBetween(id, month.atDay(1), month.atEndOfMonth());
    }

    // Salary slips
    @PostMapping("/slips") SalarySlip generate(@RequestBody SlipRequest r) {
        return payroll.generate(r.employeeId(), r.from(), r.to(), r.overtimeHours(), r.orders(),
            r.hra(), r.bonus(), r.deductions());
    }
    @GetMapping("/employees/{id}/slips") List<SalarySlip> slipsOf(@PathVariable Long id) { return slips.findByEmployeeIdOrderByEndDateAsc(id); }
    @DeleteMapping("/slips/{id}") void deleteSlip(@PathVariable Long id) { slips.deleteById(id); }

    // Dashboards, weekly snapshot, prediction
    @GetMapping("/dashboard") Map<String, Object> dashboard() {
        LocalDate today = LocalDate.now();
        long active = employees.findByActiveTrue().size();
        double present = attendance.findByDate(today).stream().filter(a -> a.employee.active)
            .mapToDouble(a -> a.status == Status.PRESENT ? 1 : a.status == Status.HALF_DAY ? 0.5 : 0).sum();
        YearMonth m = YearMonth.from(today);
        BigDecimal total = slips.findByEndDateBetween(m.atDay(1), m.atEndOfMonth()).stream()
            .map(s -> s.netSalary).reduce(BigDecimal.ZERO, BigDecimal::add);
        return Map.of("activeEmployees", active, "attendancePercent", active == 0 ? 0 : present * 100 / active, "monthPayroll", total);
    }

    @GetMapping("/employees/{id}/dashboard") Map<String, Object> myDashboard(@PathVariable Long id) {
        Employee e = find(id);
        LocalDate today = LocalDate.now(), monthStart = today.withDayOfMonth(1), weekStart = today.with(DayOfWeek.MONDAY);
        long days = PayrollService.workingDays(monthStart, today);
        double ratio = days == 0 ? 0 : payroll.paidDays(id, monthStart, today) / days;
        double week = payroll.paidDays(id, weekStart, today);
        var history = slips.findByEmployeeIdOrderByEndDateAsc(id);
        Map<String, Object> out = new HashMap<>();
        out.put("monthAttendancePercent", ratio * 100);
        out.put("latestSlip", history.isEmpty() ? null : history.get(history.size() - 1));
        out.put("weekDaysPresent", week);
        out.put("weekEstimatedEarnings", PayrollService.times(e.basicPay, week / 26));
        out.put("projectedIncentive", PayrollService.times(e.basicPay, PayrollService.incentiveRate(ratio)));
        out.put("predictedSalary", payroll.predictFor(id));
        return out;
    }

    @GetMapping("/prediction") double totalPrediction() { // sum of each employee's forecast
        return employees.findByActiveTrue().stream().map(e -> payroll.predictFor(e.id))
            .filter(Objects::nonNull).mapToDouble(v -> v).sum();
    }

    // Employee portal: the id comes from the login, never from the URL
    private Long myId(java.security.Principal p) {
        return employees.findByCodeAndActiveTrue(p.getName())
            .orElseThrow(() -> PayrollService.error(HttpStatus.NOT_FOUND, "No such employee")).id;
    }
    @GetMapping("/me") Employee me(java.security.Principal p) { return find(myId(p)); }
    @GetMapping("/me/dashboard") Map<String, Object> mine(java.security.Principal p) { return myDashboard(myId(p)); }
    @GetMapping("/me/slips") List<SalarySlip> mySlips(java.security.Principal p) { return slipsOf(myId(p)); }
    @GetMapping("/me/calendar") List<Attendance> myCalendar(java.security.Principal p, @RequestParam YearMonth month) { return calendar(myId(p), month); }

    @ExceptionHandler(DataIntegrityViolationException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    String duplicate() { return "Duplicate or invalid data"; }
}
