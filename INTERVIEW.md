# Run
1. Install JDK 17+, Maven, MySQL and Node.js (current LTS).
2. Set environment variables DB_PASSWORD and ADMIN_PASSWORD.
3. Backend: mvn spring-boot:run
4. Frontend (second terminal): cd frontend, npm install, npm run dev
5. Open http://localhost:5173. Log in as admin, add an employee, then log in with that employee code and password.

# Interview questions
**Explain the flow.** Request -> controller (Api) -> service (PayrollService) -> repository (JPA) -> MySQL.

**How do you stop overlapping slips?** Two periods overlap if oldStart <= newEnd and oldEnd >= newStart.

**What if two admins click Generate together?** The transaction locks the employee row, so the second request waits and then sees the first slip.

**Why BigDecimal?** double has rounding errors with money.

**Why soft delete?** Past payslips must stay.

**How does prediction work?** A least squares line through past net salaries, read at the next position. It needs 2+ slips.

**Its limitations?** Little data, only a straight trend, and it assumes monthly slips.

**What is dependency injection?** Spring creates the objects and passes them into constructors.

**How is it secured?** Spring Security, HTTP Basic, BCrypt password hashes and two roles. Employees use /api/me, so they cannot request another person's data.

**What would you improve?** Use HTTPS and expiring JWT tokens, add tests and pagination.
