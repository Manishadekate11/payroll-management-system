package com.payroll;
import jakarta.persistence.*;
import org.springframework.data.jpa.repository.JpaRepository;

@Entity
class EmployeePhoto {
    @Id
    public Long employeeId;
    public String type;
    @Lob @Column(columnDefinition = "MEDIUMBLOB")
    public byte[] data;
}

interface PhotoRepo extends JpaRepository<EmployeePhoto, Long> {}
