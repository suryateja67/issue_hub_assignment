# Product Requirements Document - IssueHub

## Project Overview
IssueHub is a lightweight bug tracking and project management application designed for development teams. It provides essential features for tracking issues, managing projects, and collaborating through comments.

## Tech Stack
- **Backend**: FastAPI (Python) with PostgreSQL
- **Frontend**: React with shadcn/ui components
- **Authentication**: JWT-based auth with bcrypt password hashing
- **Database**: PostgreSQL with SQLAlchemy ORM and Alembic migrations

## Core Features Implemented

### 1. Authentication System
- ✅ User signup with email and password
- ✅ User login with JWT token generation
- ✅ Protected routes requiring authentication
- ✅ Password hashing with bcrypt
- ✅ Token-based API authentication (Bearer tokens)

### 2. User Roles
- ✅ **Member**: Can create/read issues, comment, view all project issues
- ✅ **Maintainer**: Can update/assign/delete/close any issue, manage project membership

### 3. Project Management
- ✅ Create projects with name, key, and description
- ✅ List all projects user belongs to
- ✅ Add members to projects (maintainer only)
- ✅ Automatic maintainer assignment to project creator

### 4. Issue Management
- ✅ Create issues with title, description, priority, assignee
- ✅ View issue details
- ✅ Update issues (title, description, priority, status, assignee)
- ✅ Delete issues (reporter or maintainer only)
- ✅ Issue statuses: Open, In Progress, Resolved, Closed
- ✅ Issue priorities: Low, Medium, High, Critical

### 5. Filtering & Search
- ✅ Search issues by title
- ✅ Filter by status
- ✅ Filter by priority
- ✅ Filter by assignee
- ✅ Sort by created_at, priority, or status

### 6. Comments
- ✅ Add comments to issues
- ✅ View comment thread
- ✅ Author attribution with timestamps

### 7. Frontend Pages
- ✅ Login/Signup pages
- ✅ Projects list page with create functionality
- ✅ Project detail page with issues list and filters
- ✅ Issue detail page with comments

### 8. Testing
- ✅ Backend tests.

### 9. Documentation
- ✅ Comprehensive README with setup instructions
- ✅ API endpoint documentation
- ✅ Architecture overview
- ✅ Demo credentials

## Database Schema

### Users Table
- id (UUID, primary key)
- name (string)
- email (string, unique)
- password_hash (string)
- created_at (datetime)

### Projects Table
- id (UUID, primary key)
- name (string)
- key (string, unique)
- description (text)
- created_at (datetime)

### Project Members Table
- id (UUID, primary key)
- project_id (foreign key)
- user_id (foreign key)
- role (enum: member, maintainer)

### Issues Table
- id (UUID, primary key)
- project_id (foreign key)
- title (string)
- description (text)
- status (enum: open, in_progress, resolved, closed)
- priority (enum: low, medium, high, critical)
- reporter_id (foreign key)
- assignee_id (foreign key, nullable)
- created_at (datetime)
- updated_at (datetime)

### Comments Table
- id (UUID, primary key)
- issue_id (foreign key)
- author_id (foreign key)
- body (text)
- created_at (datetime)

## API Endpoints

All endpoints use `/api` prefix for proper routing.

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login and receive JWT token
- `GET /api/me` - Get current user profile

### Projects
- `POST /api/projects` - Create new project
- `GET /api/projects` - List user's projects
- `POST /api/projects/{id}/members` - Add member to project

### Issues
- `GET /api/projects/{id}/issues` - List issues with filters
- `POST /api/projects/{id}/issues` - Create issue
- `GET /api/issues/{id}` - Get issue details
- `PATCH /api/issues/{id}` - Update issue
- `DELETE /api/issues/{id}` - Delete issue

### Comments
- `GET /api/issues/{id}/comments` - List comments
- `POST /api/issues/{id}/comments` - Add comment

## Security Features
- Password hashing with bcrypt
- JWT token-based authentication
- Role-based authorization
- Input validation with Pydantic
- Protected API endpoints
- CORS configuration

## Deployment Information
- Backend runs on port 8001
- Frontend runs on port 3000
- PostgreSQL runs on port 5432
- Environment variables configured in .env files

## Demo Data
Seed script creates:
- 4 demo users
- 2 projects (Web Application, Mobile App)
- 14 sample issues across both projects
- 8 sample comments

All demo users have password: `password123`

## Success Criteria Met
✅ JWT-based authentication working
✅ Role-based access control implemented
✅ Full CRUD for projects and issues
✅ Advanced filtering and search
✅ Comment system functional
✅ Clean, responsive UI
✅ Backend tests passing
✅ Comprehensive documentation
✅ Demo data for testing
