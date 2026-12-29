# Borno Healthcare – Frontend

## Demo Credentials

| Role | Email | Password |
|---|---|---|
| Admin | admin@test.com | 12345678 |
| Doctor | doctor@test.com | 12345678 |


## Live Application

[Add Deployed Frontend URL]

## Project Overview

A responsive healthcare and diagnostic center management application built with Next.js and TypeScript.

## Technology Stack

- Next.js
- React
- TypeScript
- Tailwind CSS
- Axios
- TanStack Query
- Lucide React

## Features

- Login and patient registration
- Dashboard
- Branch listing
- Doctor listing and search
- Appointment booking
- My Appointments
- Patient queue tracking
- Queue management
- Laboratory tests and reports
- Reception desk
- Audit logs

## Installation & Setup

### 1. Clone Repository

```bash
git clone <FRONTEND_GITHUB_URL>
cd Borno-code-frontend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Variables

Create `.env.local` in the root directory:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### 4. Start Development Server

```bash
npm run dev
```

Open:

`http://localhost:3000`

## Backend Connection

The frontend communicates with the Backend REST API.

Make sure the backend server is running before using the application.

## Production Build

```bash
npm run build
```

Start production server:

```bash
npm start
```


## Related Repositories

- Backend: https://github.com/mominulislamsharon/Healthcare-Queue-Management-Backend

**Note:** All patient and medical data used in this project are fictional.