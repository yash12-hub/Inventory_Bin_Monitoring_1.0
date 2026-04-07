# Project Inventory Backend

Spring Boot backend for inventory monitoring with persistent MySQL storage.

## Tech Stack
- Java 17
- Spring Boot 3.3
- Spring Web, Validation, Data JPA, AOP
- Flyway migrations
- MySQL
- Maven

## Package Structure
- `com.teama.inventory.config` – CORS and app configuration
- `com.teama.inventory.aop` – request/service logging aspect
- `com.teama.inventory.model` – JPA entities and enums
- `com.teama.inventory.repository` – Spring Data repositories
- `com.teama.inventory.dao` – DAO wrappers over repositories
- `com.teama.inventory.dto` – request/response DTOs
- `com.teama.inventory.service` – business logic
- `com.teama.inventory.controller` – REST APIs
- `com.teama.inventory.exception` – custom exceptions and global error handler
- `src/main/resources/db/migration` – Flyway SQL migrations

## Database Configuration
Configured in `src/main/resources/application.yml`:
- URL: `jdbc:mysql://localhost:3306/project_inventory`
- Username: `root`
- Password: `root`

Flyway runs automatically and creates all tables with PK/FK relations.

## Main APIs
Base URL: `http://localhost:8081/api`

### Brands
- `GET /brands` – list active brands summary
- `POST /brands` – create brand with initial product
- `DELETE /brands/{brandId}` – soft delete brand and its active products

### Products
- `GET /products?brandId=&search=` – list/filter products
- `POST /products` – create product under existing brand
- `PUT /products/{productId}` – update product details
- `POST /products/add-stock` – add stock
- `POST /products/sell` – sell stock (auto-order supported)
- `DELETE /products/{productId}` – soft delete product

### Transactions
- `GET /transactions?type=&limit=` – transaction history and filtering

### Notifications
- `GET /notifications?unreadOnly=` – list notifications
- `PATCH /notifications/{notificationId}/read` – mark one as read
- `PATCH /notifications/read-all` – mark all as read

### Dashboard
- `GET /dashboard` – KPI summary + revenue/category breakdown + recent activity

## Run Instructions
1. Install MySQL and ensure root credentials are:
   - user: `root`
   - password: `root`
2. Create DB manually (optional):
   - `CREATE DATABASE project_inventory;`
3. Install Maven and Java 17.
4. From `backend` folder, run:
   - `mvn spring-boot:run`

## Notes
- Product and brand deletion are soft deletes (`is_active = false`).
- Transactions and notifications are persisted for analytics and audit trails.
- Auto-order triggers transaction and notification events when stock drops to threshold.
