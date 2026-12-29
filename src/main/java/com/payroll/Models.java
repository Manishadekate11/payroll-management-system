package com.payroll;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

enum Status { PRESENT, ABSENT, LEAVE, HALF_DAY }

@Entity
class Employee {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    @NotBlank @Column(unique = true)
    public String code;
    @NotBlank
    public String name;
    public String department, designation;
    @NotNull @Positive
    public BigDecimal basicPay;
    public boolean active = true;
    // accepted in requests, never sent back in responses
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    public String password;
}

@Entity
@Table(uniqueConstraints = @UniqueConstraint(columnNames = {"employee_id", "date"}))
class Attendance {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    @ManyToOne(optional = false)
    public Employee employee;
    public LocalDate date;
    @Enumerated(EnumType.STRING)
    public Status status;
}

@Entity
class SalarySlip {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    @ManyToOne(optional = false)
    public Employee employee;
    public LocalDate startDate, endDate;
    public int rating, orders;
    public double overtimeHours;
    public BigDecimal basic, hra, bonus, incentive, overtimePay, orderPay, deductions, netSalary;
}

interface EmployeeRepo extends JpaRepository<Employee, Long> {
    List<Employee> findByActiveTrue();
    Optional<Employee> findByCodeAndActiveTrue(String code);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select e from Employee e where e.id = :id")
    Optional<Employee> lockById(Long id);
}

interface AttendanceRepo extends JpaRepository<Attendance, Long> {
    Optional<Attendance> findByEmployeeIdAndDate(Long employeeId, LocalDate date);
    List<Attendance> findByEmployeeIdAndDateBetween(Long employeeId, LocalDate from, LocalDate to);
    List<Attendance> findByDate(LocalDate date);
}

interface SlipRepo extends JpaRepository<SalarySlip, Long> {
    boolean existsByEmployeeIdAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
            Long employeeId, LocalDate end, LocalDate start);
    List<SalarySlip> findByEmployeeIdOrderByEndDateAsc(Long employeeId);
    List<SalarySlip> findByEndDateBetween(LocalDate from, LocalDate to);
}