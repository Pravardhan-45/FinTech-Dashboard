# Finance Data Processing API

> 🟢 **LIVE DEMO**: [https://fintech-dashboard-pafx.onrender.com/](https://fintech-dashboard-pafx.onrender.com/)

A production-ready node.js backend for managing financial records and user roles, built with Express, TypeScript, and Prisma (SQLite). 

## ⚙️ Features

- **User and Role Management:** Endpoints for creating and managing users. Role-based access logic restricts interactions (Admins manage, Analysts view, Viewers see dashboard).
- **Financial Records CRUD:** Manage records including `amount`, `type`, `category`, and `date`. Admins have full access. Analysts can only view.
- **Dashboard APIs:** Summarized analytics for net balances, totals, and latest transactions.
- **Validation:** Strict, type-safe payload validation powered by `Zod`.
- **JWT Auth:** Bearer token authentication logic baked in.

## 🛠️ Tech Stack

- Node.js (v18+)
- Express.js (Web Framework)
- TypeScript (Type Safety)
- Prisma (ORM)
- SQLite (Easiest local setup)
- Zod (Input validation)
- Jest / Supertest (Integration testing)

## 🚀 Getting Started

To run this backend locally, follow these simple steps:

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Initialize Database** (will seed structure to `./dev.db`):
   ```bash
   npx prisma db push
   npx prisma generate
   ```

3. **Start the Development Server:**
   ```bash
   npm run dev
   ```
   The API will now be running at `http://localhost:3000`. 

## 🧪 Testing

Run automated tests to verify business logic and authentication measures:
```bash
npm run test
```

## 🔒 Access Control Logic Summary

| Role    | Allowed Resources |
| -------- | ------- |
| **ADMIN**  | Manage all users, Manage all records, View Dashboard |
| **ANALYST** | View records, View Dashboard |
| **VIEWER**  | View Dashboard only |

## 🚀 Key Endpoints

- `POST /api/auth/register` (Registration)
- `POST /api/auth/login` (Dispense token)
- `GET /api/dashboard/summary` (Analytics route)
- `GET /api/records` (Retrieve records, supports filtering by `type`, `category`, `startDate`, `endDate`)
- `POST /api/records` (Create financial record)
- `GET /api/users` (Admin: get all users)

## 💡 Architectural Decisions and Trade-offs

1. **SQLite Database:** Used for the submission to guarantee that an evaluator does not need to configure an external RDBMS prior to running. Prisma can seamlessly switch this to a PostgreSQL cluster just by updating `provider = "postgresql"` in `schema.prisma`.
2. **Controller/Service Flow:** While traditional enterprise apps use strong Controller->Service->Repository abstractions, Prisma inherently provides the repository layer. The controller files house the route operations to minimize abstraction-overload for this assignment's scale.
3. **Zod Parsing**: Placed inside an express middleware (`validateRequest.ts`) to immediately reject poor requests, ensuring our business-logic only sees 100% typed data.

## 👨‍💻 Developer
**Pravardhan Aare** - Backend Developer Intern Candidate
