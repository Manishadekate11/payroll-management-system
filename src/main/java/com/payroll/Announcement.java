package com.payroll;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

@Entity
class Announcement {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    public String title;
    @Column(length = 1000)
    public String message;
    public LocalDateTime postedAt;
}

interface AnnouncementRepo extends JpaRepository<Announcement, Long> {
    List<Announcement> findAllByOrderByIdDesc();
}
