# EventFlow – Event Management & Registration Platform

EventFlow is a full-stack event management platform that helps organizations create and manage events, customize public event pages, configure registration forms, manage ticket categories, and track participants.

## Features

### Organization & Authentication
- Organization registration and login.
- Secure password hashing using bcrypt.
- JWT-based authentication using HTTP-only cookies.
- Protected organization-specific routes and data.

### Event Management
- Create, update, view, publish, and close events.
- Manage event details, schedules, venues, and categories.
- Organization-specific event management.

### Landing Page Builder
- Customize event landing page headings and subheadings.
- Add event highlights.
- Customize primary and secondary theme colors and fonts.
- Preview event information on the public event page.

### Registration Form Builder
- Configure custom registration fields.
- Support text, email, phone, dropdown, and textarea fields.
- Configure required fields and dropdown options.

### Ticket Management
- Create and manage ticket categories.
- Configure ticket capacity and registration dates.
- Track registered participants and remaining seats.
- Prevent registrations when tickets are sold out or registration is closed.

### Participant Management
- Register participants through public event pages.
- View participant details and registration responses.
- Search and filter registrations.
- Cancel registrations and automatically restore available seats.
- Export participant data as CSV.

### Dashboard
- View event and registration statistics.
- Track upcoming events.
- View recent registrations and available seats.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript |
| Styling | Tailwind CSS |
| Routing | React Router DOM |
| Icons | Lucide React |
| Notifications | React Hot Toast |
| API Communication | Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Caching | Redis |
| Authentication | JWT, bcrypt |
| Containerization | Docker, Docker Compose |

## Project Structure

```text
event-management-platform/
│
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── layouts/
│       ├── pages/
│       ├── services/
│       ├── App.jsx
│       └── main.jsx
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── .env.example
│
├── docker-compose.yml
├── .gitignore
└── README.md
```

## Prerequisites

Install the following before running the project:

- Node.js and npm
- Docker Desktop
- Git

MongoDB and Redis run through Docker Compose, so separate local installations are not required.

## Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/thinkersolver100/Event-Flow.git
cd Event-Flow
```

### 2. Configure Docker environment variables

Create a `.env` file in the project root:

```env
MONGO_ROOT_USERNAME=your_mongodb_username
MONGO_ROOT_PASSWORD=your_mongodb_password
REDIS_PASSWORD=your_redis_password
```

Use your own secure credentials.

### 3. Start MongoDB and Redis

```bash
docker compose up -d
```

Check container status:

```bash
docker compose ps
```

### 4. Configure the backend

Navigate to the server directory:

```bash
cd server
npm install
```

Create a `.env` file inside `server/` using `.env.example` as a reference.

Example configuration:

```env
PORT=5001
NODE_ENV=development
MONGODB_URI=mongodb://your_mongodb_username:your_mongodb_password@127.0.0.1:27017/event_management_platform?authSource=admin
REDIS_URL=redis://:your_redis_password@127.0.0.1:6379
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
```

Replace the example credentials with the same credentials configured in the root `.env` file.

Start the backend:

```bash
npm run dev
```

The backend runs at:

`http://localhost:5001`

### 5. Configure the frontend

Open a second terminal:

```bash
cd client
npm install
npm run dev
```

The frontend runs at:

`http://localhost:5173`

## API Overview

The backend exposes REST APIs for the following modules:

| Module | Base Route | Purpose |
|---|---|---|
| Authentication | `/api/auth` | Organization registration, login, logout, and profile |
| Events | `/api/events` | Event CRUD and publishing |
| Tickets | `/api/tickets` | Ticket category management |
| Registrations | `/api/registrations` | Public registration and participant management |
| Dashboard | `/api/dashboard` | Organization dashboard statistics |

Protected API routes require an authenticated session.

## Security

- Passwords are hashed using bcrypt.
- Authentication uses JWT stored in HTTP-only cookies.
- Protected routes verify the authenticated organization.
- Organization data is scoped to its owner.
- Ticket capacity is updated atomically during registration.
- CSV export includes protection against spreadsheet formula injection.
- Environment files and secrets are excluded from Git.

## Running the Application

Start the services in this order:

1. Start Docker Desktop.
2. Start MongoDB and Redis using Docker Compose.
3. Start the backend from the `server` directory.
4. Start the frontend from the `client` directory.
5. Open `http://localhost:5173` in your browser.

## Author

**Shikhar Gupta**

GitHub: [thinkersolver100](https://github.com/thinkersolver100)

Repository: [Event-Flow](https://github.com/thinkersolver100/Event-Flow)
