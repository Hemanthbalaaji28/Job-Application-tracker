# JobTrack — Job Application Management System

A full-stack job application tracker built with **Java 21**, **Spring Boot 3.5**, **Spring Data JPA**, **MySQL**, and a **HTML/CSS/JavaScript** dashboard served directly by Spring Boot.

## Features

- **Dashboard Statistics**: Real-time totals for Total, Applied, Assessment, Interview, Offer, and Rejected applications (click any stat card to filter).
- **Full CRUD Management**: Create, view details/notes, edit, and delete job applications.
- **Quick Status Updates**: Change application status inline directly from the table.
- **Search & Filtering**: Search across company name, job title, and location, and filter by status (`APPLIED`, `ASSESSMENT`, `INTERVIEW`, `OFFER`, `REJECTED`, `WITHDRAWN`).
- **Validation & Error Handling**: Jakarta Bean Validation on request DTOs with centralized JSON error responses via `@RestControllerAdvice`.

## Architecture

```
Browser (HTML / CSS / JS Fetch API)
        │
        ▼ HTTP / JSON
JobApplicationController  (REST endpoints)
        │
        ▼
JobApplicationService     (Business logic & DTO mapping)
        │
        ▼
JobApplicationRepository  (Spring Data JPA)
        │
        ▼
MySQL (jobtracker_db.job_applications)
```

## Project Structure

```
JobTracker/
├── pom.xml
├── README.md
└── src/main/
    ├── java/com/jobtracker/
    │   ├── JobTrackerApplication.java
    │   ├── controller/
    │   │   └── JobApplicationController.java
    │   ├── dto/
    │   │   ├── DashboardStats.java
    │   │   ├── JobApplicationRequest.java
    │   │   ├── JobApplicationResponse.java
    │   │   └── StatusUpdateRequest.java
    │   ├── entity/
    │   │   ├── ApplicationStatus.java
    │   │   └── JobApplication.java
    │   ├── exception/
    │   │   ├── GlobalExceptionHandler.java
    │   │   └── ResourceNotFoundException.java
    │   ├── repository/
    │   │   └── JobApplicationRepository.java
    │   └── service/
    │       ├── JobApplicationService.java
    │       └── JobApplicationServiceImpl.java
    └── resources/
        ├── application.properties
        ├── db/
        │   └── schema.sql
        └── static/
            ├── index.html
            ├── css/
            │   └── style.css
            └── js/
                └── app.js
```

## Prerequisites

- **Java 21 LTS**
- **Apache Maven 3.9+**
- **MySQL 8.x**

## Setup & Run (Windows)

### 1. Configure MySQL

Ensure your MySQL server is running. You can either run `src/main/resources/db/schema.sql` in MySQL Workbench / CLI, or let Spring Boot create the database and table automatically on startup (`createDatabaseIfNotExist=true` and `spring.jpa.hibernate.ddl-auto=update`).

To run the SQL script manually:

```powershell
mysql -u root -p < src\main\resources\db\schema.sql
```

### 2. Set Database Credentials

By default, `src/main/resources/application.properties` uses `root` / `root` (or reads `DB_USERNAME` and `DB_PASSWORD` environment variables).

Set environment variables in PowerShell before running:

```powershell
$env:DB_USERNAME="root"
$env:DB_PASSWORD="your_mysql_password"
```

Or update `spring.datasource.username` and `spring.datasource.password` directly in `src/main/resources/application.properties`.

### 3. Build & Run

```powershell
cd "C:\Java fullstack\JobTracker"
.\mvnw.cmd spring-boot:run
```

If you have Maven installed globally, you can also run `mvn spring-boot:run`.

### 4. Open in Browser

Navigate to:

```
http://localhost:8080
```

## REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/applications` | List applications (optional `?status=` and `?search=`) |
| `GET` | `/api/applications/stats` | Get dashboard counts by status |
| `GET` | `/api/applications/{id}` | Get a single application by ID |
| `POST` | `/api/applications` | Create a new job application |
| `PUT` | `/api/applications/{id}` | Update an existing job application |
| `PATCH` | `/api/applications/{id}/status` | Update only the status (`{"status": "INTERVIEW"}`) |
| `DELETE` | `/api/applications/{id}` | Delete an application |
