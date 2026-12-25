# Sweety — Blood Glucose Tracker

A responsive full-stack blood glucose tracking application that allows users to securely record, manage and analyze their daily glucose measurements.

Developed as a technical assignment for the **Kenpath Junior Full Stack Developer – JavaScript & AI** position.

## Features

### Authentication

- User registration and login
- Secure password hashing using bcrypt
- JWT-based authentication
- Protected frontend routes
- Persistent login sessions
- User-specific data access

### Glucose Readings

- Add, view, edit and delete glucose readings
- Four supported daily time slots:
  - Morning (fasting)
  - After breakfast
  - After lunch
  - After dinner
- Date-based filtering
- Whole-number glucose validation between 40 and 600 mg/dl
- Prevention of duplicate readings for the same date and time slot
- Maximum of four readings per day
- Prevention of future-date entries
- User-friendly validation and error messages

### Dashboard and Reports

- Daily glucose overview
- Daily recording progress
- Maximum, minimum and average glucose values
- Total reading count
- Daily report with individual readings
- Month-to-date report
- Previous month report
- Date selection and automatic report fetching
- Average glucose rounded to one decimal place
- Friendly loading, error and empty states

### Bonus Features

#### 1. Server-Side Pagination

- PostgreSQL pagination using parameterized `LIMIT` and `OFFSET` queries.
- Configurable page sizes with a default of 20 readings per page.
- Previous, next and numbered page navigation.
- Total record count, total pages and current page metadata.
- Date filtering combined with pagination.
- Automatic page reset when filters or page size change.
- Automatic adjustment when the last reading on a page is deleted.
- Backward-compatible unpaginated requests for reading forms and existing functionality.

#### 2. Monthly Glucose Trend Visualization

- Interactive and responsive line chart using Recharts.
- Daily maximum, minimum and average glucose measurements for the previous calendar month.
- PostgreSQL aggregation using `GROUP BY`, `MAX`, `MIN`, `AVG` and `COUNT`.
- Calendar date generation using `generate_series()`.
- Missing measurements displayed as gaps rather than zero values.
- Interactive tooltips showing the date, glucose statistics and reading count.
- Recorded-day count and user-specific chart data.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, Bootstrap 5 |
| Routing | React Router DOM |
| Forms | React Hook Form |
| HTTP Client | Axios |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Database Driver | node-postgres (pg) |
| Authentication | JWT, bcrypt |
| Validation | Express Validator |
| Security | Helmet, CORS |
| Testing | Vitest, Supertest |
| Version Control | Git, GitHub |

## System Architecture

```text
React Frontend
      |
      | HTTP / REST API / JWT
      v
Express Routes
      |
      v
Authentication and Validation Middleware
      |
      v
Controllers
      |
      v
Service Layer
      |
      v
PostgreSQL Connection Pool
      |
      v
PostgreSQL Database
```

The backend follows a layered architecture that separates routing, authentication, validation, request handling and business logic.

Parameterized SQL queries are used to prevent SQL injection, while PostgreSQL constraints enforce data integrity.

## Project Structure

```text
Sweety/
├── client/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── constants/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── styles/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── server/
│   ├── database/
│   │   ├── schema.sql
│   │   ├── init.js
│   │   └── seed.js
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── validators/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   ├── .env.example
│   ├── .env.test.example
│   ├── vitest.config.js
│   └── package.json
├── screenshots/
├── .gitignore
└── README.md
```

## Prerequisites

- Node.js 22 or 24 LTS, compatible with the installed dependencies
- npm
- PostgreSQL
- Git

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/Sweety.git
cd Sweety
```

### 2. Create PostgreSQL databases

Using pgAdmin or the PostgreSQL command-line client, execute:

```sql
CREATE DATABASE sweety_db;
CREATE DATABASE sweety_test_db;
```

The second database is used exclusively for automated testing.

### 3. Configure the backend

```bash
cd server
npm ci
```

Copy `.env.example` to `.env`.

Configure the following environment variables:

```env
PORT=5000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=5432
DB_NAME=sweety_db
DB_USER=postgres
DB_PASSWORD=your_postgresql_password
JWT_SECRET=your_secure_random_secret
JWT_EXPIRES_IN=1d
CLIENT_URL=http://localhost:5173
```

Generate a secure JWT secret using:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Initialize the database schema:

```bash
npm run db:init
```

Seed the database with demonstration data:

```bash
npm run db:seed
```

Start the backend:

```bash
npm run dev
```

The backend runs at:

```text
http://localhost:5000
```

Health check:

```text
http://localhost:5000/api/health
```

### 4. Configure the frontend

Open a separate terminal from the project root.

```bash
cd client
npm ci
```

Copy `.env.example` to `.env`.

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open:

```text
http://localhost:5173
```

## Demo Account

After successfully running the seed script on a fresh database:

| Field | Value |
|---|---|
| Email | demo@example.com |
| Password | Sweety@123 |

The demo account contains fictional glucose readings for testing the dashboard, reading history and reports.

These credentials are for local demonstration only.

## API Documentation

Base URL:

```text
http://localhost:5000/api
```

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | /auth/register | Register a user |
| POST | /auth/login | Authenticate a user |
| GET | /auth/me | Retrieve authenticated user |

### Glucose Readings

| Method | Endpoint | Description |
|---|---|---|
| POST | /readings | Create a reading |
| GET | /readings | Retrieve user readings |
| GET | /readings?date=YYYY-MM-DD | Filter readings by date |
| GET | /readings/:id | Retrieve a reading |
| PUT | /readings/:id | Update a reading |
| DELETE | /readings/:id | Delete a reading |

### Reports

| Method | Endpoint | Description |
|---|---|---|
| GET | /reports/daily?date=YYYY-MM-DD | Daily report |
| GET | /reports/month-to-date?date=YYYY-MM-DD | Month-to-date report |
| GET | /reports/monthly?date=YYYY-MM-DD | Previous month report |

All readings and report endpoints require authentication.

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

### Example Create Reading Request

```json
{
    "reading_date": "2026-12-25",
    "time_slot": "morning",
    "glucose_value": 110
}
```

Supported time slot values:

```text
morning
after_breakfast
after_lunch
after_dinner
```

### Example Daily Report

```json
{
    "success": true,
    "message": "Report generated successfully.",
    "data": {
        "type": "daily",
        "selectedDate": "2026-12-25",
        "startDate": "2026-12-25",
        "endDate": "2026-12-25",
        "hasReadings": true,
        "statistics": {
            "maximum": 145,
            "minimum": 110,
            "average": 127.5,
            "count": 4
        },
        "message": "Report generated successfully.",
        "readings": []
    }
}
```

The readings array is abbreviated for documentation purposes. Actual daily reports include the individual recorded measurements.

## Database Design

### Users Table

| Column | Type | Constraint |
|---|---|---|
| id | INTEGER | Primary key |
| name | VARCHAR(100) | Not null |
| email | VARCHAR(255) | Unique, not null |
| password_hash | VARCHAR(255) | Not null |
| created_at | TIMESTAMPTZ | Default NOW() |
| updated_at | TIMESTAMPTZ | Default NOW() |

### Readings Table

| Column | Type | Constraint |
|---|---|---|
| id | INTEGER | Primary key |
| user_id | INTEGER | Foreign key |
| reading_date | DATE | Not null |
| time_slot | VARCHAR(30) | Valid time slot |
| glucose_value | INTEGER | Between 40 and 600 |
| created_at | TIMESTAMPTZ | Default NOW() |
| updated_at | TIMESTAMPTZ | Default NOW() |

### Relationship

```text
Users (1) ─────────── (Many) Readings
```

A composite unique constraint on `(user_id, reading_date, time_slot)` prevents duplicate time slots, including concurrent duplicate insertions.

Combined with the four permitted time slots, this constraint ensures that a user cannot record more than four readings per day.

## Automated Testing

The backend includes 64 automated tests using Vitest and Supertest with a dedicated PostgreSQL test database.

| Test Suite | Tests |
|---|---:|
| Authentication API | 11 |
| Glucose Readings API | 24 |
| Reports API | 13 |
| Date Utilities | 16 |
| Total | 64 |

Test coverage includes:

- Registration and login
- Password hashing
- Authentication failures
- Reading CRUD operations
- Input validation
- Duplicate and concurrent reading prevention
- User authorization and data isolation
- Report calculations
- Empty reports
- Leap years and year boundaries

### Run Backend Tests

Ensure `sweety_test_db` exists.

Copy `server/.env.test.example` to `server/.env.test`.

Configure the PostgreSQL credentials and a separate JWT secret. Ensure:

```env
NODE_ENV=test
DB_NAME=sweety_test_db
```

From the server directory:

```bash
npm test
```

The test setup initializes the schema and resets data in the dedicated test database. Never configure the tests to use a production database.

### Frontend Quality Checks

From the client directory:

```bash
npm run lint
npm run build
```

## Screenshots

### Login

![Login](screenshots/login.png)

### Dashboard

![Dashboard](screenshots/dashboard.png)

### Reading History

![Reading History](screenshots/pagination-readings.png)

### Add Reading

![Add Reading](screenshots/add-readings.png)

### Daily Report

![Daily Report](screenshots/daily-report.png)

### Month-to-Date Report

![Month-to-Date Report](screenshots/month-to-date-report.png)

### Previous Month Report

![Previous Month Report](screenshots/monthly-glucose-chart.png)

## Notes and Assumptions

- Application dates are interpreted using the Asia/Kolkata time zone.
- Glucose measurements are recorded in mg/dl.
- The accepted glucose range is an assignment validation requirement, not a medical recommendation.
- A minimum password length of eight characters is required.
- Email addresses are normalized to lowercase.
- Month-to-date reports include the first day of the selected month through the selected date.
- Monthly reports represent the complete calendar month preceding the selected date.
- Empty reports return null glucose statistics and a reading count of zero.
- JWT tokens are stored in localStorage for this assignment.
- All demonstration readings are fictional.
- This application is a technical demonstration and is not intended for clinical decision-making.

## Future Improvements

- Paginated reading history
- Interactive glucose trend charts
- Docker Compose configuration
- Frontend automated testing
- Redis-based report caching
- Background reminder jobs
- Doctor and patient role management
- Secure HttpOnly cookie-based authentication
- Rate limiting and additional production security controls

## Author

**Raghavendra Nelagali**

MCA Graduate — 2026

Full Stack Developer

Built as part of the Kenpath technical assessment.