# Apartment Water Can Tracker

A full-stack web application for apartment associations to manage water can deliveries, vendors, monthly expenses, and analytics.

## Features

* JWT Authentication
* Role-Based Access Control (Admin, Security)
* Vendor Management
* Water Delivery Logging
* Automatic Cost Calculation
* Dashboard Analytics
* Monthly Reports
* CSV Export
* Excel Export
* PDF Export

## Tech Stack

### Frontend

* React
* Vite
* Tailwind CSS
* Axios
* Recharts

### Backend

* Node.js
* Express.js
* Prisma ORM
* PostgreSQL
* JWT
* bcrypt

## Installation

### Backend

```bash
cd server
npm install
npm run dev
```

### Frontend

```bash
cd client
npm install
npm run dev
```

## Environment Variables

Create a `.env` file:

```env
PORT=5000
DATABASE_URL=your_database_url
JWT_SECRET=your_secret
```

## Project Modules

1. Authentication & Authorization
2. Vendor Management
3. Delivery Logging
4. Dashboard & Analytics
5. Reports & Export

## Future Enhancements

* Email Reports
* Docker Support
* CI/CD Pipeline
* Unit Testing
* Audit Logs
