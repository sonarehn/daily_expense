# KhataFlow Java Spring Boot + MySQL 8 Backend

Standalone Spring Boot 3 + Spring Data JPA + MySQL 8 implementation matching KhataFlow's `/api/*` endpoints.

## Prerequisites
- Java 21+
- Maven 3.9+
- MySQL 8.0+

## Database Setup
```sql
CREATE DATABASE khataflow CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```
Apply `src/main/resources/schema.sql`, then configure environment variables:
- `DB_HOST`
- `DB_PORT` (default `3306`)
- `DB_NAME` (default `khataflow`)
- `DB_USER`
- `DB_PASSWORD`
- `FIREBASE_PROJECT_ID`

## Run
```bash
mvn spring-boot:run
```
