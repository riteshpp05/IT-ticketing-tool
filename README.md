<div align="center">
  <img src="apps/client/public/login.svg" alt="Abhiyanta ServiceHub" width="540" />
  <br />
  <p><strong>Internal IT Ticketing & Service Desk Platform</strong></p>
  <p>Abhiyanta India Solutions Pvt. Ltd.</p>

  <p>
    <img src="https://img.shields.io/badge/Status-Production%20Ready-emerald?style=flat-square" alt="Status" />
    <img src="https://img.shields.io/badge/Frontend-Next.js%2013-blue?style=flat-square" alt="Frontend" />
    <img src="https://img.shields.io/badge/Backend-Fastify%20%2B%20Prisma-indigo?style=flat-square" alt="Backend" />
    <img src="https://img.shields.io/badge/Database-PostgreSQL-336791?style=flat-square" alt="Database" />
    <img src="https://img.shields.io/badge/Theme-Light%20%2F%20Dark-amber?style=flat-square" alt="Theme" />
  </p>
</div>

---

## 📌 Overview

**Abhiyanta ServiceHub** is the central IT ticketing, incident management, and employee request portal for **Abhiyanta India Solutions Pvt. Ltd.**. It provides engineering teams, support staff, and corporate employees with a fast, modern platform to raise issues, manage service queues, track resolution lifecycles, and collaborate in real time.

---

## ✨ Features & Capabilities

### 🎫 Comprehensive Ticket Management
- **Structured Identifiers**: Auto-generated ticket tracking codes (`INC-2026-XXXX`).
- **Dynamic Prioritization**: Low, Medium, and High priority flags with clear visual badges.
- **State Workflow**: Open, In Progress, Review, and Resolved lifecycle management.
- **Rich Document Editor**: Block-based editor for detailed ticket descriptions, steps to reproduce, and logs.
- **Comments & Activity Stream**: Public replies and internal notes with timestamped audit history.
- **Assignment & Transfers**: Instant transfer of tickets between IT specialists and departments.

### 📊 Modern User Experience
- **Compact Dashboard**: Real-time summary of open tickets, resolved count, and unassigned queues.
- **Multiple Views**: Filterable ticket lists and interactive Kanban board by status.
- **Universal Keyboard Shortcuts**: Fast single-key navigation across the entire application:
  - `c` : Create new ticket modal
  - `h` : Go to Dashboard
  - `t` : View all tickets
  - `o` : Open tickets queue
  - `f` : Closed / resolved tickets
  - `d` : Knowledge Notes / Documentation
  - `a` : Administration panel
  - `[` : Toggle sidebar
- **Clean Theme Engine**: One-click switching between **Light** and **Dark** modes with persistent preference storage.

### 🛡️ Administration & Role-Based Access
- **Department & Organization Management**: Client/department categorizations.
- **Staff Directory**: Role management for administrators, IT specialists, and regular employees.
- **Email & IMAP Integration**: Automatic ticket generation from incoming support emails.
- **Webhooks**: Automated notifications to corporate communication tools.

---

## 🏗️ Project Architecture

This repository is organized as a workspace monorepo:

```
Ticket/
├── apps/
│   ├── client/                  # Frontend Next.js web application
│   │   ├── @/shadcn/            # UI components, hooks, and Kanban blocks
│   │   ├── components/          # Ticket details, modals, dropdowns
│   │   ├── layouts/             # App layout, admin layout, portal layout
│   │   ├── pages/               # Application routes & screens
│   │   │   ├── auth/            # Authentication (login, password reset)
│   │   │   ├── issues/          # Ticket queues (open, closed, kanban)
│   │   │   ├── admin/           # Administrative consoles
│   │   │   ├── new.tsx          # Ticket creation screen
│   │   │   └── index.tsx        # Main dashboard
│   │   ├── public/              # Brand assets, SVG logos, favicons
│   │   └── styles/              # Global Tailwind CSS definitions
│   │
│   └── api/                     # Backend Fastify REST API
│       ├── prisma/              # Database schema & migrations
│       └── src/
│           ├── controllers/     # Tickets, users, departments, comments
│           ├── routes/          # API route registrations
│           └── lib/             # Email, notifications, authentication
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js**: v18 or later (tested on v20 and v24)
- **PostgreSQL**: v14 or later (running locally or via Docker)

---

### Step 1: Clone & Install Dependencies

```bash
git clone <repository-url>
cd Ticket

# Install root & workspace dependencies
npm install
```

---

### Step 2: Configure & Start PostgreSQL

You can run PostgreSQL via Docker or your local PostgreSQL service:

```bash
# Example via Docker:
docker run -d \
  --name abhiyanta-postgres \
  -p 5432:5432 \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=abhiyanta \
  postgres:15-alpine
```

---

### Step 3: Configure Environment Variables

**Backend (`apps/api/.env`):**
```env
DB_USERNAME="postgres"
DB_PASSWORD="postgres"
DB_HOST="localhost"
DB_PORT="5432"
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/abhiyanta?schema=public"
SECRET="your-jwt-secret-key-here"
PORT=5003
```

**Frontend (`apps/client/.env.local`):**
```env
NEXT_PUBLIC_API_URL="http://localhost:5003"
NEXT_PUBLIC_CLIENT_VERSION="1.2.0"
```

---

### Step 4: Run Database Migrations & Seed Data

```bash
cd apps/api

# Push Prisma schema to the database
npx prisma db push

# (Optional) Seed initial users and demo tickets
node src/prisma/seed.js
```

---

### Step 5: Start the Development Servers

**Run the API server (Port 5003):**
```bash
cd apps/api
npx tsx src/main.ts
```

**Run the Client frontend (Port 3005):**
```bash
cd apps/client
npx next dev -p 3005
```

Open your browser and navigate to:
👉 **[http://localhost:3005](http://localhost:3005)**

---

## 🔐 Default Access Credentials

Pre-configured accounts for development and testing:

| Role | Email | Password | Access Level |
|---|---|---|---|
| **Super Admin** | `aarav.sharma@abhiyanta.com` | `Abhiyanta@2026` | Full platform administration |
| **IT Specialist** | `neha.patil@abhiyanta.com` | `Abhiyanta@2026` | Ticket resolution & queue management |
| **Systems Agent** | `rahul.deshmukh@abhiyanta.com` | `Abhiyanta@2026` | Ticket operations & assignments |
| **Employee** | `priya.kulkarni@abhiyanta.com` | `Abhiyanta@2026` | Self-service ticket logging |

---

## 📡 Key API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/v1/auth/login` | Authenticate user and receive JWT session token |
| `GET` | `/api/v1/tickets/all` | Fetch all tickets for the active user / queue |
| `GET` | `/api/v1/ticket/:id` | Retrieve single ticket details, metadata, and comments |
| `POST` | `/api/v1/ticket/new` | Create a new service ticket |
| `PUT` | `/api/v1/ticket/update` | Update title, priority, status, or description |
| `PUT` | `/api/v1/ticket/status/update` | Toggle ticket status (Open ⟷ Closed) |
| `POST` | `/api/v1/ticket/transfer` | Reassign ticket to another IT specialist |
| `POST` | `/api/v1/ticket/comment` | Add public reply or internal note |
| `GET` | `/api/v1/users/all` | List all registered employees and staff |
| `GET` | `/api/v1/clients/all` | List all departments and operational units |

---

## 🎨 Theme & Branding Customization

- **Logo Assets**: Located in `apps/client/public/`:
  - `abhiyanta-logo.svg`: Primary monogram emblem.
  - `login.svg`: Horizontal brand banner (`abhiyanta.com` & wordmark).
  - `favicon/`: High-resolution device icons (16px, 32px, 180px, 192px, 512px).
- **Themes**: Switchable via the sidebar footer dropdown (**Light** / **Dark**), backed by Tailwind CSS design tokens.

---

## 🏢 Corporate Contact & Support

**Abhiyanta India Solutions Pvt. Ltd.**
- **Internal IT Helpline**: Ext. 4400
- **Support Dispatch**: `it-support@abhiyanta.com`
- **Internal Portal**: [http://localhost:3005](http://localhost:3005)

---

<div align="center">
  <small>&copy; 2026 Abhiyanta India Solutions Pvt. Ltd. All rights reserved. Strictly for internal corporate use.</small>
</div>
