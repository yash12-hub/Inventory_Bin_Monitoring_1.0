# Project Inventory

A full-stack inventory monitoring platform built with **React + Vite** (frontend) and **Spring Boot + MySQL** (backend).

It is designed for warehouse/mobile inventory operations with shelf-row visibility, stock movement tracking, notifications, profile-based access, and interactive dashboard analytics.

---

## Highlights

- Role-aware login/signup with designation (Manager/Supervisor/Owner/Stakeholder/Admin)
- Signup protection with secret access code (`2482`) for controlled account creation
- Guest mode (read-only)
- Inventory lifecycle operations:
  - Add stock
  - Move out stock
  - Create/delete series and brands
  - Edit auto-order settings
- Shelf-based warehouse model:
  - `50` shelves × `10` rows × `1000` units per row
  - One brand per shelf reservation
  - One series per row
  - Shelf search + highlight + jump-to-row-details UX
- Dashboard and analytics:
  - Weekly moved-in/moved-out charts
  - Brand/category/series breakdown
  - Low-stock and out-of-stock monitoring
- Notifications and transaction history with configurable limits (via Settings)
- Profile & security management:
  - Edit name, email, designation, password
  - Remember device option
  - Delete profile

---

## Tech Stack

### Frontend
- React (Vite)
- Tailwind CSS
- Axios
- Recharts

### Backend
- Java 17
- Spring Boot 3.3
- Spring Web, Validation, Data JPA, AOP
- Flyway
- MySQL
- Maven

---

## Repository Structure

```text
project-inventory/
├─ frontend/                      # React + Vite application
│  ├─ src/
│  ├─ package.json
│  ├─ .gitignore
│  └─ README.md
├─ backend/                       # Spring Boot API service
│  ├─ src/main/java/com/teama/inventory/
│  ├─ src/main/resources/
│  ├─ pom.xml
│  └─ README.md
├─ .gitignore                     # Root, full-stack ignore rules
└─ README.md                      # This file
```

---

## Prerequisites

- **Node.js** 18+
- **npm** 9+
- **Java** 17
- **Maven** 3.8+
- **MySQL** 8+

---

## Configuration

### Backend (`backend/src/main/resources/application.yml`)

Default local database settings expected by project:
- URL: `jdbc:mysql://localhost:3306/project_inventory`
- Username: `root`
- Password: `root`

Create DB once if needed:

```sql
CREATE DATABASE project_inventory;
```

Flyway migrations run automatically on backend startup.

### Frontend (`frontend/.env` optional)

If required, set API base URL:

```env
VITE_API_BASE_URL=http://localhost:8081/api
```

---

## Run Locally (Windows PowerShell)

### 1) Start Backend

```powershell
Set-Location "c:\Users\2482904\OneDrive - Cognizant\Desktop\project-inventory\backend"
mvn spring-boot:run
```

Backend default: `http://localhost:8081`

### 2) Start Frontend

```powershell
Set-Location "c:\Users\2482904\OneDrive - Cognizant\Desktop\project-inventory\frontend"
npm install
npm run dev
```

Frontend default: `http://localhost:5173`

---

## Build Commands

### Frontend

```powershell
Set-Location "c:\Users\2482904\OneDrive - Cognizant\Desktop\project-inventory\frontend"
npm run build
```

### Backend

```powershell
Set-Location "c:\Users\2482904\OneDrive - Cognizant\Desktop\project-inventory\backend"
mvn -DskipTests package
```

---

## Core API Overview

Base URL: `http://localhost:8081/api`

### Brands
- `GET /brands`
- `POST /brands`
- `DELETE /brands/{brandId}`

### Products
- `GET /products`
- `POST /products`
- `PUT /products/{productId}`
- `POST /products/add-stock`
- `POST /products/move-out` (preferred)
- `POST /products/sell` (compatibility)
- `DELETE /products/{productId}`

### Transactions
- `GET /transactions?type=&limit=`

### Notifications
- `GET /notifications?unreadOnly=&limit=`
- `PATCH /notifications/{notificationId}/read`
- `PATCH /notifications/read-all`

### Dashboard
- `GET /dashboard`

---

## Settings Behavior

From app **Settings**, users can configure:
- Notifications retained: `10` or `20`
- Transactions retained: `100` or `200`
- Theme mode: `Sun Day` (light) / `Moon Night` (dark)
- Profile and credential details

These preferences are stored locally in browser storage for device-level persistence.

---

## Authentication Notes (Current Scope)

Authentication is currently **local-storage based** (frontend-side) for internal/demo workflows.

- Signup requires secret code `2482`
- Accounts are stored client-side
- Not intended for production security as-is

For production, replace with backend-authenticated login (JWT/session, hashed passwords, secure storage, RBAC).

---

## GitHub Push (First Time)

Run from repository root (`project-inventory`):

```powershell
Set-Location "c:\Users\2482904\OneDrive - Cognizant\Desktop\project-inventory"
git init
git add .
git commit -m "Initial commit: Project Inventory full-stack app"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

---

## License

Add your preferred license before public release (e.g., MIT).
