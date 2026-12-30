package com.payroll;
import jakarta.persistence.*;
import org.springframework.data.jpa.repository.JpaRepository;

@Entity
class EmployeePhoto {
    @Id
    public Long employeeId;
    public String type;
     @Column(length = 16777215)
    public byte[] data;
}

interface PhotoRepo extends JpaRepository<EmployeePhoto, Long> {}
