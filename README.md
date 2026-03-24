# AutoFix Backend

Full back-end application for **AutoFix**, a platform designed to serve car maintenance, repair, and diagnostic services.

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js 
- **Language:** TypeScript
- **ORM:** Prisma
- **Database:** MySQL 8.0
- **Containerization:** Docker & Docker Compose
- **Authentication:** JWT (JSON Web Tokens) & bcrypt

## Core Features

- **Authentication & Roles:** Secure JWT-based authentication supporting multiple user roles (`ENGINEER`, `ADMIN`, `CUSTOMER`, `TECHNICIAN`, `MANAGER`).
- **Vehicle Management:** Register and track customer vehicles by VIN, brand, and model.
- **Service Catalog:** Manage different types of car maintenance services (e.g., Oil Change, Brake Service, Engine Service).
- **Booking System:** End-to-end booking flow including scheduling, technician assignment, status tracking, and history.
- **Inventory Management:** Track auto parts, manage quantities, and monitor inventory audits securely.
- **Payment Processing:** Support for both Credit Card and Cash payments with comprehensive transaction receipts.
- **Ratings:** Customer rating and review system for technicians.

## Prerequisites

Before running the project, ensure you have the following installed:
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [Docker & Docker Compose](https://www.docker.com/)
- [Git](https://git-scm.com/)

## Getting Started

### 1. Clone the Repository
```bash
git clone <repository_url>
cd autoFix-backend
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Summary
Copy your `.env.example` to `.env` (if applicable) and configure your environment variables:
```env
DATABASE_URL="mysql://alithamer:Ali1999%Ali1999@localhost:3306/autoFix"
# Add your JWT secrets and other configurations here
```

### 4. Start Infrastructure (Database)
The project includes a `docker-compose.yml` to easily set up MySQL and phpMyAdmin.
```bash
docker-compose up -d mysql phpmyadmin
```
*(MySQL will run on port 3306, phpMyAdmin on port 8080)*

### 5. Database Setup (Prisma)
Generate the Prisma Client and apply migrations to your local database:
```bash
npx prisma generate
npx prisma db push
# or if using migrations
npx prisma migrate dev
```

### 6. Run the Application
Start the development server using `nodemon` and `tsx`:
```bash
npm run dev
```

## Available Scripts

- `npm run dev` - Starts the development server with live-reloading.
- `npm run build` - Compiles the TypeScript source code to JavaScript.
- `npm run start` - Starts the compiled server for production.
- `npm run prisma:generate` - Generates the Prisma client typings.

## Project Structure

```text
src/
├── modules/            # Domain-driven feature modules
│   ├── auth/           # User authentication
│   ├── booking/        # Scheduling and appointments
│   ├── inventory/      # Parts and stock management
│   ├── payment/        # Transactions and receipts
│   ├── services/       # Car maintenance services list
│   ├── user/           # User/technician management
│   ├── vehicle/        # Customer vehicles
│   └── shared/         # Shared utilities and middlewares
├── generated/prisma/   # Prisma generated client
└── server.ts           # Application entry point
```

## License
ISC
