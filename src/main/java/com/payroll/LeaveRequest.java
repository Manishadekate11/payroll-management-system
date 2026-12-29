package com.payroll;
import jakarta.persistence.*;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

enum LeaveStatus { PENDING, APPROVED, REJECTED }

@Entity
class LeaveRequest {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    @ManyToOne(optional = false)
    public Employee employee;
    public LocalDate startDate, endDate;
    public String reason;
    @Enumerated(EnumType.STRING)
    public LeaveStatus status = LeaveStatus.PENDING;
    @Version
    public Long version; // stops two admins deciding the same request at once
}

interface LeaveRepo extends JpaRepository<LeaveRequest, Long> {
    List<LeaveRequest> findAllByOrderByIdDesc();
    List<LeaveRequest> findByEmployeeCodeOrderByIdDesc(String code);
    boolean existsByEmployeeIdAndStatusNotAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
            Long employeeId, LeaveStatus status, LocalDate end, LocalDate start);
}
