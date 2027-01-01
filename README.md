<img width="1888" height="882" alt="Screenshot 2027-01-01 134546" src="https://github.com/user-attachments/assets/e6aa15e3-4b1c-4be2-b191-26af4ef79ebd" /><img width="1888" height="882" alt="Screenshot 2027-01-01 134546" src="https://github.com/user-attachments/assets/44485500-ce69-45bb-a642-6b7e17e4c0ff" /><div align="center">

# 💼 PayrollPro: Payroll Management System

A full stack web app for employees, attendance, leave and salary slips.

[![Live Demo](https://img.shields.io/badge/Live_Demo-Open_App-success?style=for-the-badge)](https://payroll-management-system-j5e0.onrender.com)

![Java](https://img.shields.io/badge/Java-21-orange)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.5-6DB33F)
![React](https://img.shields.io/badge/React-Vite-61DAFB)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4)
![MySQL](https://img.shields.io/badge/MySQL-local-4479A1)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-deployed-4169E1)
![Docker](https://img.shields.io/badge/Docker-Render-2496ED)

</div>

## 🔗 Links

- **Live app:** https://payroll-management-system-j5e0.onrender.com
- **Source code:** https://github.com/Manishadekate11/payroll-management-system

> The app runs on a free server, so the first load can take 2 to 3 minutes. Please use made-up data only.

## ✨ Features

| 👩‍💼 Admin | 🧑‍💻 Employee |
|---|---|
| Dashboard with attendance and payroll figures | Personal dashboard and profile |
| Add, edit and delete employees | Color-coded attendance calendar |
| Mark and view attendance | View salary slips and save as PDF |
| Generate, view and delete salary slips | Weekly earnings snapshot |
| Approve or reject leave | Apply for leave and see history |
| Announcements and employee photos | Read announcements |
| Salary prediction, search and notifications | Personal salary prediction |

Public pages: Home, About us, Contact us and Login.

## 🏗️ How it works

```mermaid
flowchart LR
    A[React + Tailwind] -->|REST API| B[Spring Security]
    B --> C[Controllers]
    C --> D[Services and Repositories]
    D -->|JPA / Hibernate| E[(MySQL or PostgreSQL)]
```

## 🧠 Highlights

- **No overlapping salary slips:** the employee row is locked while the dates are checked.
- **Hashed passwords:** employee passwords are stored with BCrypt.
- **Separate access:** admin and employee APIs are protected by role.
- **Leave updates attendance:** approved days are saved as leave automatically.
- **Salary prediction:** simple linear regression over past salary slips (needs at least two).

## 🧮 Salary rules

| Item | Rule |
|---|---|
| Basic | Monthly basic pay × paid days ÷ 26 |
| Paid days | Present = 1, Leave = 1, Half-day = 0.5 (Sundays excluded) |
| HRA | 20% of basic, unless entered manually |
| Incentive | 5% of basic from 75% attendance, 10% from 90% |
| Overtime | Basic pay × hours × 1.5 ÷ 208 |
| Orders | ₹10 each |
| Deductions | 12% of basic, unless entered manually |

Net salary = basic + HRA + bonus + incentive + overtime + orders − deductions

## 🚀 Run locally

**You need:** JDK 17 or newer, Maven, MySQL 8 and Node.js 22.

```bash
git clone https://github.com/Manishadekate11/payroll-management-system.git
cd payroll-management-system
```

**1. Backend.** Set `DB_PASSWORD` (your MySQL password) and `ADMIN_PASSWORD` (a password you choose), then run:

```bash
mvn spring-boot:run
```

In IntelliJ, add them under **Run → Edit Configurations**. The database is created automatically.

**2. Frontend.** In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. Sign in as `admin` with your `ADMIN_PASSWORD`. Employees sign in with their employee ID and the password set by the admin.

## ☁️ Deployment

A multi-stage `Dockerfile` builds the React app, packages it inside Spring Boot and runs both as one service on **Render**. The database is **PostgreSQL on Aiven**. Connection details and passwords are supplied as environment variables: `DB_URL`, `DB_USER`, `DB_PASSWORD` and `ADMIN_PASSWORD`.

## 📸 Screenshots
### Home page
![Home]
<img width="1897" height="870" alt="Screenshot 2027-01-01 140229" src="https://github.com/user-attachments/assets/959fcce1-66d7-40f2-be23-3fd0231b2984" />

### Admin dashboard
![Admin dashboard]
<img width="1913" height="860" alt="Screenshot 2027-01-01 134406" src="https://github.com/user-attachments/assets/e9d0092c-f4b6-473d-b443-2f650cc79938" />

### Mark Attendance
![Mark Attendance]
<img width="1913" height="857" alt="Screenshot 2027-01-01 134425" src="https://github.com/user-attachments/assets/f0f7040b-3cc9-4e65-9a9c-b7777832069b" />

### Salary slip
![Salary slip]
<img width="1892" height="867" alt="Screenshot 2027-01-01 134507" src="https://github.com/user-attachments/assets/2a9e359f-cc7c-4366-a08a-1662895d3569" />

### Employee dashboard
![Employee dashboard]
<img width="1888" height="882" alt="Screenshot 2027-01-01 134546" src="https://github.com/user-attachments/assets/3bed2d95-ba6a-4191-b37b-06435384acc2" />

### Employee My Attendance
![Employee My Attendance]
<img width="1893" height="882" alt="Screenshot 2027-01-01 134612" src="https://github.com/user-attachments/assets/043f73d4-3290-4990-b885-78c1d45be9a3" />

 


## 🔭 Future improvements

- Token-based login
- Automated tests
- Cloud storage for photos

## 📝 Note

This is a learning project and is not meant for real payroll use. I used AI tools for help with coding and debugging.

## 👩‍💻 Author

**Manisha Dekate** · [GitHub](https://github.com/Manishadekate11)
