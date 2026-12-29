package com.payroll;
import java.io.IOException;
import java.security.Principal;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api")
public class ExtraController {
    private final AnnouncementRepo news;
    private final PhotoRepo photos;
    private final EmployeeRepo employees;

    ExtraController(AnnouncementRepo n, PhotoRepo p, EmployeeRepo e) { news = n; photos = p; employees = e; }

    @GetMapping({"/announcements", "/me/announcements"}) List<Announcement> list() { return news.findAllByOrderByIdDesc(); }

    @PostMapping("/announcements") Announcement post(@RequestBody Announcement a) {
        if (a.title == null || a.title.isBlank() || a.message == null || a.message.isBlank()
                || a.title.length() > 200 || a.message.length() > 1000)
            throw PayrollService.error(HttpStatus.BAD_REQUEST, "Give a short title and a message");
        a.id = null; a.postedAt = LocalDateTime.now();
        return news.save(a);
    }

    @DeleteMapping("/announcements/{id}") void delete(@PathVariable Long id) { news.deleteById(id); }

    @PostMapping("/employees/{id}/photo") void upload(@PathVariable Long id, @RequestParam MultipartFile file) throws IOException {
        if (!employees.existsById(id)) throw PayrollService.error(HttpStatus.NOT_FOUND, "No such employee");
        String type = file.getContentType();
        if (!"image/jpeg".equals(type) && !"image/png".equals(type))
            throw PayrollService.error(HttpStatus.BAD_REQUEST, "Use a JPG or PNG image");
        EmployeePhoto p = new EmployeePhoto();
        p.employeeId = id; p.type = type; p.data = file.getBytes();
        photos.save(p);
    }

    @GetMapping("/employees/{id}/photo") ResponseEntity<byte[]> photo(@PathVariable Long id) {
        return photos.findById(id)
                .map(p -> ResponseEntity.ok().contentType(MediaType.parseMediaType(p.type)).body(p.data))
                .orElseGet(() -> ResponseEntity.noContent().build());
    }

    // the employee id comes from the login, so nobody can ask for another person's photo here
    @GetMapping("/me/photo") ResponseEntity<byte[]> myPhoto(Principal p) {
        return photo(employees.findByCodeAndActiveTrue(p.getName()).orElseThrow().id);
    }
}
