# 🚀 IssueHub - Quick Start Guide

## Complete Setup Instructions for Local Development

This guide will help you set up and run IssueHub on your local machine.

---

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Python 3.11+** - [Download](https://www.python.org/downloads/)
- **Node.js 20+** and **Yarn** - [Download Node.js](https://nodejs.org/)
- **PostgreSQL 15+** - [Download](https://www.postgresql.org/download/)
- **Git** (optional, for cloning)

### Install Yarn (if not already installed)
```bash
npm install -g yarn
```

---

## 📦 Step 1: Get the Code

The complete project structure:
```
issuehub/
├── backend/                 # FastAPI backend
│   ├── server.py           # Main application
│   ├── models.py           # Database models
│   ├── schemas.py          # Pydantic schemas
│   ├── database.py         # Database config
│   ├── auth.py             # Authentication
│   ├── seed.py             # Demo data
│   ├── test_api.py         # Tests
│   ├── requirements.txt    # Python dependencies
│   ├── .env                # Backend environment variables
│   ├── alembic.ini         # Alembic config
│   └── alembic/            # Database migrations
├── frontend/               # React frontend
│   ├── src/
│   │   ├── pages/          # Page components
│   │   ├── components/     # Reusable components
│   │   ├── contexts/       # React contexts
│   │   ├── services/       # API services
│   │   └── App.js          # Main app
│   ├── package.json        # Node dependencies
│   └── .env                # Frontend environment variables
└── README.md               # Full documentation
```

---

## 🗄️ Step 2: PostgreSQL Setup

### On Linux/Ubuntu:
```bash
# Install PostgreSQL
sudo apt-get update
sudo apt-get install postgresql postgresql-contrib

# Start PostgreSQL service
sudo service postgresql start

# Create database and user
sudo -u postgres psql << EOF
CREATE DATABASE issuehub;
CREATE USER issuehub_user WITH PASSWORD 'issuehub_password';
GRANT ALL PRIVILEGES ON DATABASE issuehub TO issuehub_user;
\c issuehub
GRANT ALL ON SCHEMA public TO issuehub_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO issuehub_user;
EOF
```

### On macOS:
```bash
# Install PostgreSQL with Homebrew
brew install postgresql@15

# Start PostgreSQL service
brew services start postgresql@15

# Create database and user
psql postgres << EOF
CREATE DATABASE issuehub;
CREATE USER issuehub_user WITH PASSWORD 'issuehub_password';
GRANT ALL PRIVILEGES ON DATABASE issuehub TO issuehub_user;
\c issuehub
GRANT ALL ON SCHEMA public TO issuehub_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO issuehub_user;
EOF
```

### On Windows:
1. Download and install PostgreSQL from [official website](https://www.postgresql.org/download/windows/)
2. Open pgAdmin or psql command line
3. Run the following SQL:
```sql
CREATE DATABASE issuehub;
CREATE USER issuehub_user WITH PASSWORD 'issuehub_password';
GRANT ALL PRIVILEGES ON DATABASE issuehub TO issuehub_user;
\c issuehub
GRANT ALL ON SCHEMA public TO issuehub_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO issuehub_user;
```

---

## 🔧 Step 3: Backend Setup

### Navigate to backend directory:
```bash
cd backend
```

### Create and activate virtual environment (recommended):

**On Linux/macOS:**
```bash
python3 -m venv venv
source venv/bin/activate
```

**On Windows:**
```bash
python -m venv venv
venv\Scripts\activate
```

### Install Python dependencies:
```bash
pip install -r requirements.txt
```

### Configure environment variables:

The `backend/.env` file should contain:
```env
DATABASE_URL="postgresql://issuehub_user:issuehub_password@localhost:5432/issuehub"
JWT_SECRET_KEY="your-secret-key-change-in-production-123456789"
JWT_ALGORITHM="HS256"
JWT_ACCESS_TOKEN_EXPIRE_MINUTES=1440
CORS_ORIGINS="*"
```

**Note:** If your PostgreSQL is on a different port or host, update the `DATABASE_URL` accordingly.

### Run database migrations:
```bash
alembic upgrade head
```

You should see:
```
INFO  [alembic.runtime.migration] Running upgrade  -> ebfb3f44717b, Initial migration with all tables
```

### (Optional) Seed database with demo data:
```bash
python seed.py
```

This creates 4 demo users, 2 projects, 14 issues, and 8 comments.

### Start the backend server:
```bash
uvicorn server:app --host 0.0.0.0 --port 8001 --reload
```

You should see:
```
INFO:     Uvicorn running on http://0.0.0.0:8001 (Press CTRL+C to quit)
INFO:     Started reloader process
INFO:     Started server process
INFO:     Waiting for application startup.
INFO:     Application startup complete.
```

**Keep this terminal running!**

Test the backend:
```bash
# In a new terminal
curl http://localhost:8001/api/
```

You should see: `{"message":"IssueHub API is running"}`

---

## 🎨 Step 4: Frontend Setup

Open a **new terminal** (keep the backend running).

### Navigate to frontend directory:
```bash
cd frontend
```

### Install Node dependencies:
```bash
yarn install
```

This will install all required packages including React, Tailwind CSS, and UI components.

### Configure environment variables:

The `frontend/.env` file should contain:
```env
REACT_APP_BACKEND_URL=http://localhost:8001
WDS_SOCKET_PORT=443
ENABLE_HEALTH_CHECK=false
```

**Note:** Make sure `REACT_APP_BACKEND_URL` points to your backend server (default: `http://localhost:8001`).

### Start the frontend development server:
```bash
yarn start
```

You should see:
```
Compiled successfully!

You can now view frontend in the browser.

  Local:            http://localhost:3000
```

The browser should automatically open at `http://localhost:3000`.

---

## 🎉 Step 5: Access the Application

### URLs:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8001
- **API Documentation**: http://localhost:8001/docs (Swagger UI)

### Demo Login Credentials:

| Email | Password | Role | Project |
|-------|----------|------|---------|
| alice@example.com | password123 | Maintainer | Web Application |
| bob@example.com | password123 | Maintainer | Mobile App |
| charlie@example.com | password123 | Member | Web Application |
| diana@example.com | password123 | Member | Mobile App |

---

## 🎯 Using the Application

### 1. **Login/Signup**
- Navigate to http://localhost:3000
- Use demo credentials or sign up for a new account

### 2. **Create a Project**
- Click "New Project" button
- Enter project name, key (e.g., "PROJ"), and description
- You'll be automatically assigned as maintainer

### 3. **Create Issues**
- Click on a project card
- Click "New Issue" button
- Fill in title, description, priority, and optionally assign to a team member
- Submit the issue

### 4. **Filter & Search Issues**
- Use the search box to search by title
- Filter by status (Open, In Progress, Resolved, Closed)
- Filter by priority (Low, Medium, High, Critical)
- Sort by created date, priority, or status

### 5. **View Issue Details**
- Click on any issue card
- View full details
- Add comments
- Change status or assignee (maintainers only)
- Delete issue (reporter or maintainers only)

### 6. **Add Team Members**
- This feature requires backend API call (can be added to frontend)
- Use API directly: `POST /api/projects/{id}/members`

---

## 📁 Project Structure Summary

```
issuehub/
├── backend/
│   ├── server.py              # Main FastAPI app with all API endpoints
│   ├── models.py              # SQLAlchemy database models
│   ├── schemas.py             # Pydantic request/response schemas
│   ├── database.py            # Database connection setup
│   ├── auth.py                # JWT authentication utilities
│   ├── seed.py                # Database seeding script
│   ├── test_api.py            # Pytest test suite
│   ├── requirements.txt       # Python dependencies
│   ├── .env                   # Environment variables
│   ├── alembic.ini            # Alembic configuration
│   └── alembic/
│       └── versions/          # Database migration files
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Login.js       # Login page
│   │   │   ├── Signup.js      # Signup page
│   │   │   ├── Projects.js    # Projects list page
│   │   │   ├── ProjectDetail.js   # Project detail with issues
│   │   │   └── IssueDetail.js     # Issue detail with comments
│   │   ├── components/
│   │   │   ├── Navbar.js      # Navigation bar
│   │   │   ├── ProtectedRoute.js  # Auth guard
│   │   │   └── ui/            # shadcn/ui components
│   │   ├── contexts/
│   │   │   └── AuthContext.js # Authentication context
│   │   ├── services/
│   │   │   └── api.js         # Axios API client
│   │   ├── App.js             # Main app with routes
│   │   └── index.js           # Entry point
│   ├── package.json           # Node dependencies
│   └── .env                   # Environment variables
│
└── README.md                  # Full documentation
```

---

## 🔐 Security Notes

For **development**:
- JWT secret can be simple
- CORS is set to `*` (allow all origins)
- Passwords are hashed with bcrypt ✅

For **production**:
- Use a strong, random JWT secret key
- Restrict CORS to specific domains
- Use HTTPS for all connections
- Store tokens in httpOnly cookies instead of localStorage
- Add rate limiting
- Enable database SSL connections

---

## 📚 Additional Resources

- **Full Documentation**: See `README.md` in root directory
- **API Documentation**: http://localhost:8001/docs (when backend is running)
- **Product Requirements**: See `PRD.md`

---

## 🆘 Need Help?

If you encounter any issues:

1. Check that PostgreSQL is running
2. Verify backend is running on port 8001
3. Verify frontend is running on port 3000
4. Check all `.env` files have correct values
5. Try running database migrations again
6. Check terminal logs for specific error messages

---

## 📦 Deployment (Future)

For deploying to production:

**Backend:**
- Deploy to Railway, Render, or AWS
- Set environment variables in platform
- Use managed PostgreSQL (e.g., Railway PostgreSQL)
- Update CORS_ORIGINS to frontend URL

**Frontend:**
- Deploy to Vercel, Netlify, or AWS S3
- Update REACT_APP_BACKEND_URL to backend API URL
- Enable HTTPS

---

## ✅ Success Checklist

- [ ] PostgreSQL installed and running
- [ ] Database `issuehub` created
- [ ] Backend dependencies installed
- [ ] Backend `.env` file configured
- [ ] Database migrations completed
- [ ] Backend server running on port 8001
- [ ] Frontend dependencies installed
- [ ] Frontend `.env` file configured
- [ ] Frontend server running on port 3000
- [ ] Can access login page at http://localhost:3000
- [ ] Can login with demo credentials

---

**🎉 Congratulations! IssueHub is now running on your machine!**

Start by logging in with `alice@example.com` / `password123` and explore the features!
