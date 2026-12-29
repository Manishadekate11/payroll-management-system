package com.payroll;
import java.security.Principal;
import java.time.*;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class LeaveController {
    private final LeaveRepo leaves;
    private final EmployeeRepo employees;
    private final AttendanceRepo attendance;

    LeaveController(LeaveRepo l, EmployeeRepo e, AttendanceRepo a) { leaves = l; employees = e; attendance = a; }

    record Apply(LocalDate startDate, LocalDate endDate, String reason) {}

    @GetMapping("/me/leaves") List<LeaveRequest> mine(Principal p) { return leaves.findByEmployeeCodeOrderByIdDesc(p.getName()); }

    @Transactional
    @PostMapping("/me/leaves") LeaveRequest apply(Principal p, @RequestBody Apply a) {
        if (a.startDate() == null || a.endDate() == null || a.endDate().isBefore(a.startDate())
                || a.endDate().isAfter(a.startDate().plusDays(30)) || a.reason() == null || a.reason().isBlank())
            throw PayrollService.error(HttpStatus.BAD_REQUEST, "Give a reason and valid dates (up to 31 days)");
        Long id = employees.findByCodeAndActiveTrue(p.getName())
                .orElseThrow(() -> PayrollService.error(HttpStatus.NOT_FOUND, "No such employee")).id;
        Employee e = employees.lockById(id).orElseThrow();
        if (leaves.existsByEmployeeIdAndStatusNotAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
                id, LeaveStatus.REJECTED, a.endDate(), a.startDate()))
            throw PayrollService.error(HttpStatus.CONFLICT, "You already have leave on these dates");
        LeaveRequest r = new LeaveRequest();
        r.employee = e; r.startDate = a.startDate(); r.endDate = a.endDate(); r.reason = a.reason().trim();
        return leaves.save(r);
    }

    @GetMapping("/leaves") List<LeaveRequest> all() { return leaves.findAllByOrderByIdDesc(); }

    @Transactional
    @PutMapping("/leaves/{id}") LeaveRequest decide(@PathVariable Long id, @RequestParam boolean approve) {
        LeaveRequest r = leaves.findById(id).orElseThrow(() -> PayrollService.error(HttpStatus.NOT_FOUND, "No such request"));
        if (r.status != LeaveStatus.PENDING) throw PayrollService.error(HttpStatus.CONFLICT, "Already decided");
        r.status = approve ? LeaveStatus.APPROVED : LeaveStatus.REJECTED;
        if (approve) // approved days go straight into attendance, so payroll counts them
            r.startDate.datesUntil(r.endDate.plusDays(1))
                .filter(d -> d.getDayOfWeek() != DayOfWeek.SUNDAY)
                .forEach(d -> {
                    Attendance a = attendance.findByEmployeeIdAndDate(r.employee.id, d).orElseGet(Attendance::new);
                    a.employee = r.employee; a.date = d; a.status = Status.LEAVE;
                    attendance.save(a);
                });
        return r;
    }
}
