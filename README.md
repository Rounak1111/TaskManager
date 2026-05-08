# Team Task Manager - Full Stack Web Application

A complete team task management system with role-based access control, real-time task updates, and project collaboration features.

## 🚀 Features

### Core Features
- **User Authentication** - JWT-based auth with 1h access tokens and 7d refresh tokens
- **Role-Based Access Control** - Admin and Member roles with different permissions
- **Project Management** - Create, read, update, delete projects with member management
- **Task Management** - Full task lifecycle with status tracking and priority levels
- **Dashboard** - Real-time stats, activity feed, overdue task alerts
- **Activity Logging** - Track all user actions across the system
- **Soft Deletes** - Safe deletion with data recovery capabilities

### Technical Highlights
- **Production-Ready** - Error handling, validation, CORS configured
- **Scalable Architecture** - Service layer pattern with clean separation of concerns
- **Database Indexed** - Optimized queries with proper database indexes
- **Responsive Design** - Mobile-first UI that works on all devices
- **Token Refresh** - Automatic token refresh without user intervention

---

## 📋 Tech Stack

### Backend
- **Runtime**: Node.js 20+
- **Framework**: Express.js
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Auth**: JWT + bcrypt
- **Validation**: Joi

### Frontend
- **Framework**: React 18
- **Routing**: React Router v6
- **Styling**: Tailwind CSS
- **HTTP Client**: Axios
- **Build Tool**: Vite

---

## 📦 Prerequisites

- Node.js 20+
- PostgreSQL 12+
- npm or yarn

---

## 🔧 Local Setup

### 1. Clone & Install

```bash
cd server
npm install

cd ../client
npm install
```

### 2. Database Setup

Create a PostgreSQL database:
```bash
createdb taskmanager
```

### 3. Backend Environment

Create `.env` in `/server`:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/taskmanager"
JWT_ACCESS_SECRET="your_access_secret_min_32_characters_here"
JWT_REFRESH_SECRET="your_refresh_secret_min_32_characters_here"
JWT_ACCESS_EXPIRY="1h"
JWT_REFRESH_EXPIRY="7d"
PORT=3000
NODE_ENV="development"
FRONTEND_URL="http://localhost:5173"
```

### 4. Frontend Environment

Create `.env` in `/client`:

```env
VITE_API_BASE_URL=http://localhost:3000/api/v1
```

### 5. Database Migration & Seed

```bash
cd server
npm run db:setup
```

This will:
- Run Prisma migrations
- Seed demo data with 3 users and 2 projects

---

## 🏃 Running the Application

### Start Backend

```bash
cd server
npm run dev
```

Server runs on `http://localhost:3000`

### Start Frontend

In another terminal:

```bash
cd client
npm run dev
```

App runs on `http://localhost:5173`

---

## 🔐 Demo Credentials

### Admin Account
- **Email**: admin@demo.com
- **Password**: Admin@1234
- **Access**: Full system access, project creation, user management

### Member Accounts
- **Email**: alice@demo.com / **Password**: Member@1234
- **Email**: bob@demo.com / **Password**: Member@1234
- **Access**: View assigned projects, update own task status

---

## 📚 API Endpoints Reference

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/register` | Register new user |
| POST | `/api/v1/auth/login` | Login user |
| POST | `/api/v1/auth/refresh` | Refresh access token |
| POST | `/api/v1/auth/logout` | Logout user |
| GET | `/api/v1/auth/me` | Get current user |

### Projects
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/projects` | List user projects |
| POST | `/api/v1/projects` | Create project (admin only) |
| GET | `/api/v1/projects/:id` | Get project detail |
| PUT | `/api/v1/projects/:id` | Update project (admin only) |
| DELETE | `/api/v1/projects/:id` | Delete project (admin only) |
| POST | `/api/v1/projects/:id/members` | Add member (admin only) |
| DELETE | `/api/v1/projects/:id/members/:userId` | Remove member (admin only) |

### Tasks
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/projects/:id/tasks` | List project tasks |
| POST | `/api/v1/projects/:id/tasks` | Create task |
| GET | `/api/v1/tasks/:id` | Get task detail |
| PUT | `/api/v1/tasks/:id` | Update task (admin only) |
| PATCH | `/api/v1/tasks/:id/status` | Update task status |
| DELETE | `/api/v1/tasks/:id` | Delete task (admin only) |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/dashboard` | Get dashboard stats |
| GET | `/api/v1/dashboard/stats` | Get task breakdown |

---

## 📁 Folder Structure

```
Assignment/
├── server/
│   ├── src/
│   │   ├── routes/           # Route definitions
│   │   ├── controllers/      # Request handlers
│   │   ├── services/         # Business logic
│   │   ├── middlewares/      # Auth, validation, error handling
│   │   ├── validators/       # Input validation schemas
│   │   ├── utils/           # JWT, logging, response formatting
│   │   ├── app.js           # Express app setup
│   │   └── server.js        # Server entry point
│   ├── prisma/
│   │   ├── schema.prisma    # Database schema
│   │   └── seed.js          # Seed script
│   ├── .env.example
│   └── package.json
│
├── client/
│   ├── src/
│   │   ├── pages/           # Page components
│   │   ├── components/      # Reusable UI components
│   │   ├── context/         # React Context (auth)
│   │   ├── hooks/           # Custom React hooks
│   │   ├── services/        # API services
│   │   ├── utils/           # Helper functions
│   │   ├── App.jsx          # Main app with routing
│   │   ├── main.jsx         # Entry point
│   │   └── index.css        # Global styles
│   ├── index.html           # HTML template
│   ├── .env.example
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
```

---

## 🔄 Authentication Flow

1. User logs in with email/password
2. Server validates credentials and returns:
   - Access token (1h expiry) - stored in sessionStorage
   - Refresh token (7d expiry) - stored in localStorage
3. Client attaches access token to all requests
4. On 401 response, client automatically refreshes token
5. If refresh fails, user redirected to login

---

## 🎨 UI Features

### Pages
- **Auth** - Login/Register with toggle
- **Dashboard** - Stats, activity feed, overdue tasks
- **Projects** - Grid of project cards with progress bars
- **Project Detail** - Task list with filters, member management
- **Task Detail** - Full task view with inline status editing

### Design
- Responsive Tailwind CSS
- Color-coded priorities and statuses
- Skeleton loaders on data fetch
- Empty states with actionable CTAs
- Toast notifications for feedback

---

## 🏗️ Database Schema

### User
- Stores user credentials, role, refresh token

### Project
- Project metadata, owner reference, soft-delete flag

### ProjectMember
- Junction table for project membership

### Task
- Task details, status, priority, assignment, soft-delete flag

### ActivityLog
- Audit trail of user actions

---

## ✨ Business Logic

### Access Control
- **Admin**: Full system access, can create/delete projects and tasks
- **Member**: Can view assigned projects, update own task status

### Task Status
- **TODO**: Initial state
- **IN_PROGRESS**: Work started
- **REVIEW**: Awaiting approval
- **DONE**: Completed

### Task Priority
- **LOW**: Green
- **MEDIUM**: Yellow
- **HIGH**: Orange
- **CRITICAL**: Red

### Overdue Detection
- Tasks with due_date < today and status != DONE are marked overdue
- Dashboard highlights overdue tasks for visibility

---

## 🚀 Deployment

### Backend (Node.js hosting)
```bash
npm run build  # If applicable
npm start
```

### Frontend (Static hosting)
```bash
npm run build
# Deploy dist/ folder
```

Update environment variables for production:
- Database URL to production PostgreSQL
- Frontend URL for CORS
- Strong JWT secrets (min 32 chars)

---

## 📝 Demo Workflow

1. **Login** as admin@demo.com / Admin@1234
2. **View Dashboard** - See stats and overdue tasks
3. **Navigate to Projects** - See pre-created projects
4. **Open a Project** - View tasks and add new ones
5. **Update Task Status** - Change status to track progress
6. **View Task Detail** - See full task information
7. **Logout** - Session ends securely

---

## 🐛 Troubleshooting

### Database Connection Error
- Verify PostgreSQL is running
- Check DATABASE_URL in .env
- Run `npm run prisma:migrate`

### CORS Error
- Verify FRONTEND_URL matches your client URL
- Check backend is running on correct port

### Token Expiry Issues
- Clear browser storage and re-login
- Verify JWT_ACCESS_SECRET and JWT_REFRESH_SECRET in .env

---

## 📄 License

This project is provided as-is for educational and commercial use.

---

## 🔗 Live Deployment

[LIVE_URL_HERE]

---

## 📞 Support

For issues or questions, refer to the API documentation and component comments throughout the codebase.

**Happy task managing! 🚀**
