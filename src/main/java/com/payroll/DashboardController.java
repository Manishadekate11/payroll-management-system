package com.payroll;
import java.time.LocalDate;
import java.util.Map;
import org.springframework.data.domain.*;
import org.springframework.web.bind.annotation.*;

@RestController
public class DashboardController {
    private final SlipRepo slips;
    private final AttendanceRepo attendance;

    DashboardController(SlipRepo s, AttendanceRepo a) { slips = s; attendance = a; }

    // admin only, because SecurityConfig protects every path outside /api/me
    @GetMapping("/api/dashboard/lists") Map<String, Object> lists() {
        var recent = slips.findAll(PageRequest.of(0, 5, Sort.by(Sort.Direction.DESC, "id"))).getContent();
        var onLeave = attendance.findByDate(LocalDate.now()).stream()
                .filter(a -> a.status == Status.LEAVE && a.employee.active)
                .map(a -> a.employee).toList();
        return Map.of("recentSlips", recent, "onLeave", onLeave);
    }
}
