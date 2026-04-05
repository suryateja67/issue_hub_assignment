from fastapi import FastAPI, APIRouter, Depends, HTTPException, status, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_, and_
from sqlalchemy.orm import selectinload
from typing import Optional, List
import os
from dotenv import load_dotenv
from pathlib import Path
import logging

from database import get_db, init_db
from models import User, Project, ProjectMember, Issue, Comment, ProjectRole, IssueStatus, IssuePriority
from schemas import (
    UserCreate, UserLogin, UserResponse, Token,
    ProjectCreate, ProjectUpdate, ProjectResponse, ProjectMemberAdd, ProjectMemberCreate, ProjectMemberResponse,
    IssueCreate, IssueUpdate, IssueResponse,
    CommentCreate, CommentResponse
)
from auth import get_password_hash, verify_password, create_access_token, get_current_user

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Create the main app
app = FastAPI(
    title="IssueHub API",
    description="Async FastAPI backend for IssueHub - Bug Tracking System",
    version="2.0.0"
)

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# ========== Startup Event ==========

@app.on_event("startup")
async def startup_event():
    """Initialize database on startup"""
    logger.info("Initializing database...")
    await init_db()
    logger.info("Database initialized successfully!")

# ========== Helper Functions (Async) ==========

async def get_user_role_in_project(db: AsyncSession, user_id: str, project_id: str) -> Optional[ProjectRole]:
    """Get user's role in a project"""
    result = await db.execute(
        select(ProjectMember).where(
            ProjectMember.user_id == user_id,
            ProjectMember.project_id == project_id
        )
    )
    membership = result.scalar_one_or_none()
    return membership.role if membership else None

async def check_project_access(db: AsyncSession, user_id: str, project_id: str) -> bool:
    """Check if user has access to a project"""
    role = await get_user_role_in_project(db, user_id, project_id)
    return role is not None

async def check_maintainer_access(db: AsyncSession, user_id: str, project_id: str) -> bool:
    """Check if user is a maintainer of the project"""
    role = await get_user_role_in_project(db, user_id, project_id)
    return role == ProjectRole.MAINTAINER

# ========== Auth Routes (Async) ==========

@api_router.post("/auth/signup", response_model=Token, status_code=status.HTTP_201_CREATED)
async def signup(user_data: UserCreate, db: AsyncSession = Depends(get_db)):
    """Register a new user"""
    # Check if user already exists
    result = await db.execute(select(User).where(User.email == user_data.email))
    existing_user = result.scalar_one_or_none()
    
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Create new user
    hashed_password = get_password_hash(user_data.password)
    new_user = User(
        name=user_data.name,
        email=user_data.email,
        password_hash=hashed_password
    )
    db.add(new_user)
    await db.flush()
    await db.refresh(new_user)
    
    # Create access token
    access_token = create_access_token(data={"sub": new_user.id})
    return {"access_token": access_token, "token_type": "bearer"}

@api_router.post("/auth/login", response_model=Token)
async def login(user_data: UserLogin, db: AsyncSession = Depends(get_db)):
    """Login user"""
    result = await db.execute(select(User).where(User.email == user_data.email))
    user = result.scalar_one_or_none()
    
    if not user or not verify_password(user_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )
    
    access_token = create_access_token(data={"sub": user.id})
    return {"access_token": access_token, "token_type": "bearer"}

@api_router.get("/me", response_model=UserResponse)
async def get_me(current_user: User = Depends(get_current_user)):
    """Get current user profile"""
    return current_user

# ========== Project Routes (Async) ==========

@api_router.post("/projects", response_model=ProjectResponse, status_code=status.HTTP_201_CREATED)
async def create_project(
    project_data: ProjectCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Create a new project (user becomes maintainer)"""
    # Check if project key already exists
    result = await db.execute(select(Project).where(Project.key == project_data.key))
    existing_project = result.scalar_one_or_none()
    
    if existing_project:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Project key already exists"
        )
    
    # Create project
    new_project = Project(
        name=project_data.name,
        key=project_data.key,
        description=project_data.description
    )
    db.add(new_project)
    await db.flush()
    await db.refresh(new_project)
    
    # Add creator as maintainer
    membership = ProjectMember(
        project_id=new_project.id,
        user_id=current_user.id,
        role=ProjectRole.MAINTAINER
    )
    db.add(membership)
    
    return new_project

@api_router.get("/projects", response_model=List[ProjectResponse])
async def list_projects(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """List all projects current user belongs to"""
    result = await db.execute(
        select(ProjectMember).where(ProjectMember.user_id == current_user.id)
    )
    memberships = result.scalars().all()
    
    project_ids = [m.project_id for m in memberships]
    
    if project_ids:
        result = await db.execute(
            select(Project).where(Project.id.in_(project_ids))
        )
        projects = result.scalars().all()
        return projects
    
    return []

@api_router.get("/projects/{project_id}/available-users", response_model=List[UserResponse])
async def get_available_users_for_project(
    project_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get all users not currently members of the project (maintainer only)"""
    # Check if current user is maintainer
    if not await check_maintainer_access(db, current_user.id, project_id):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only maintainers can view available users"
        )
    
    # Get all current member user IDs
    result = await db.execute(
        select(ProjectMember.user_id).where(ProjectMember.project_id == project_id)
    )
    member_user_ids = [row[0] for row in result.all()]
    
    # Get all users not in the member list
    result = await db.execute(
        select(User).where(User.id.not_in(member_user_ids))
    )
    available_users = result.scalars().all()
    
    return available_users

@api_router.patch("/projects/{project_id}", response_model=ProjectResponse)
async def update_project(
    project_id: str,
    project_data: ProjectUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Update a project (maintainer only)"""
    # Check if current user is maintainer
    if not await check_maintainer_access(db, current_user.id, project_id):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only maintainers can update projects"
        )
    
    # Get the project
    result = await db.execute(select(Project).where(Project.id == project_id))
    project = result.scalar_one_or_none()
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    # Update fields
    if project_data.name is not None:
        project.name = project_data.name
    if project_data.description is not None:
        project.description = project_data.description
    
    await db.flush()
    await db.refresh(project)
    
    return project

@api_router.delete("/projects/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_project(
    project_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Delete a project (maintainer only)"""
    # Check if current user is maintainer
    if not await check_maintainer_access(db, current_user.id, project_id):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only maintainers can delete projects"
        )
    
    # Delete all comments associated with issues in this project
    await db.execute(
        Comment.__table__.delete().where(
            Comment.issue_id.in_(
                select(Issue.id).where(Issue.project_id == project_id)
            )
        )
    )
    
    # Delete all issues in the project
    await db.execute(
        Issue.__table__.delete().where(Issue.project_id == project_id)
    )
    
    # Delete all memberships
    await db.execute(
        ProjectMember.__table__.delete().where(ProjectMember.project_id == project_id)
    )
    
    # Delete the project
    result = await db.execute(select(Project).where(Project.id == project_id))
    project = result.scalar_one_or_none()
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    await db.delete(project)
    
    return None

@api_router.post("/projects/{project_id}/members/create", response_model=ProjectMemberResponse, status_code=status.HTTP_201_CREATED)
async def create_and_add_member(
    project_id: str,
    member_data: ProjectMemberCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Create a new user and add them to the project (maintainer only)"""
    # Check if current user is maintainer
    if not await check_maintainer_access(db, current_user.id, project_id):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only maintainers can add members"
        )
    
    # Check if user already exists
    result = await db.execute(select(User).where(User.email == member_data.email))
    existing_user = result.scalar_one_or_none()
    
    if existing_user:
        # If user exists, just add them to the project
        result = await db.execute(
            select(ProjectMember).where(
                ProjectMember.project_id == project_id,
                ProjectMember.user_id == existing_user.id
            )
        )
        existing_member = result.scalar_one_or_none()
        
        if existing_member:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="User is already a member of this project"
            )
        
        # Add existing user to project
        membership = ProjectMember(
            project_id=project_id,
            user_id=existing_user.id,
            role=member_data.role
        )
        db.add(membership)
        await db.flush()
        await db.refresh(membership, ['user'])
        return membership
    
    # Create new user
    hashed_password = get_password_hash(member_data.password)
    new_user = User(
        name=member_data.name,
        email=member_data.email,
        password_hash=hashed_password
    )
    db.add(new_user)
    await db.flush()
    await db.refresh(new_user)
    
    # Add new user to project
    membership = ProjectMember(
        project_id=project_id,
        user_id=new_user.id,
        role=member_data.role
    )
    db.add(membership)
    await db.flush()
    await db.refresh(membership, ['user'])
    
    return membership

@api_router.get("/projects/{project_id}/members", response_model=List[ProjectMemberResponse])
async def list_project_members(
    project_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """List all members of a project"""
    # Check project access
    if not await check_project_access(db, current_user.id, project_id):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied to this project"
        )
    
    result = await db.execute(
        select(ProjectMember)
        .options(selectinload(ProjectMember.user))
        .where(ProjectMember.project_id == project_id)
    )
    members = result.scalars().all()
    
    return members

@api_router.post("/projects/{project_id}/members", response_model=ProjectMemberResponse, status_code=status.HTTP_201_CREATED)
async def add_project_member(
    project_id: str,
    member_data: ProjectMemberAdd,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Add a member to a project (maintainer only)"""
    # Check if current user is maintainer
    if not await check_maintainer_access(db, current_user.id, project_id):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only maintainers can add members"
        )
    
    # Find user by email
    result = await db.execute(select(User).where(User.email == member_data.email))
    user = result.scalar_one_or_none()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Check if already a member
    result = await db.execute(
        select(ProjectMember).where(
            ProjectMember.project_id == project_id,
            ProjectMember.user_id == user.id
        )
    )
    existing = result.scalar_one_or_none()
    
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User is already a member"
        )
    
    # Add member
    membership = ProjectMember(
        project_id=project_id,
        user_id=user.id,
        role=member_data.role
    )
    db.add(membership)
    await db.flush()
    await db.refresh(membership, ['user'])
    
    return membership

@api_router.delete("/projects/{project_id}/members/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_project_member(
    project_id: str,
    user_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Remove a member from a project (maintainer only)"""
    # Check if current user is maintainer
    if not await check_maintainer_access(db, current_user.id, project_id):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only maintainers can remove members"
        )
    
    # Cannot remove yourself if you're the only maintainer
    if user_id == current_user.id:
        result = await db.execute(
            select(ProjectMember).where(
                ProjectMember.project_id == project_id,
                ProjectMember.role == ProjectRole.MAINTAINER
            )
        )
        maintainers = result.scalars().all()
        if len(maintainers) <= 1:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot remove the last maintainer from the project"
            )
    
    # Find the membership
    result = await db.execute(
        select(ProjectMember).where(
            ProjectMember.project_id == project_id,
            ProjectMember.user_id == user_id
        )
    )
    membership = result.scalar_one_or_none()
    
    if not membership:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User is not a member of this project"
        )
    
    # Unassign all issues assigned to this user in this project
    await db.execute(
        Issue.__table__.update()
        .where(Issue.project_id == project_id, Issue.assignee_id == user_id)
        .values(assignee_id=None)
    )
    
    # Remove the membership
    await db.delete(membership)
    
    return None

# ========== Issue Routes (Async) ==========

@api_router.get("/projects/{project_id}/issues", response_model=List[IssueResponse])
async def list_issues(
    project_id: str,
    q: Optional[str] = Query(None, description="Search in title"),
    status_filter: Optional[IssueStatus] = Query(None, alias="status"),
    priority: Optional[IssuePriority] = Query(None),
    assignee: Optional[str] = Query(None, description="Assignee user ID, 'unassigned' for issues without assignee"),
    sort: Optional[str] = Query("created_at", description="Sort by: created_at, -created_at, priority, status, title"),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """List issues in a project with filters and search"""
    # Check project access
    if not await check_project_access(db, current_user.id, project_id):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied to this project"
        )
    
    # Build query
    query = (
        select(Issue)
        .options(selectinload(Issue.reporter), selectinload(Issue.assignee))
        .where(Issue.project_id == project_id)
    )
    
    # Apply filters
    if q:
        query = query.where(Issue.title.ilike(f"%{q}%"))
    if status_filter:
        query = query.where(Issue.status == status_filter)
    if priority:
        query = query.where(Issue.priority == priority)
    if assignee:
        if assignee == "unassigned":
            query = query.where(Issue.assignee_id.is_(None))
        else:
            query = query.where(Issue.assignee_id == assignee)
    
    # Apply sorting
    if sort == "priority":
        # Sort by priority (critical > high > medium > low)
        query = query.order_by(Issue.priority.desc())
    elif sort == "status":
        query = query.order_by(Issue.status)
    elif sort == "title":
        query = query.order_by(Issue.title)
    elif sort == "-created_at":
        query = query.order_by(Issue.created_at.asc())
    else:  # default: created_at
        query = query.order_by(Issue.created_at.desc())
    
    result = await db.execute(query)
    issues = result.scalars().all()
    
    return issues

@api_router.post("/projects/{project_id}/issues", response_model=IssueResponse, status_code=status.HTTP_201_CREATED)
async def create_issue(
    project_id: str,
    issue_data: IssueCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Create a new issue"""
    # Check maintainer access
    if not await check_maintainer_access(db, current_user.id, project_id):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only maintainers can create issues"
        )
    
    # Convert empty string to None for assignee_id
    assignee_id = issue_data.assignee_id if issue_data.assignee_id else None
    
    # Validate assignee if provided
    if assignee_id:
        result = await db.execute(select(User).where(User.id == assignee_id))
        assignee = result.scalar_one_or_none()
        
        if not assignee:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Assignee not found"
            )
        # Check if assignee is a member of the project
        if not await check_project_access(db, assignee_id, project_id):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Assignee is not a member of this project"
            )
    
    # Create issue
    new_issue = Issue(
        project_id=project_id,
        title=issue_data.title,
        description=issue_data.description,
        priority=issue_data.priority,
        reporter_id=current_user.id,
        assignee_id=assignee_id
    )
    db.add(new_issue)
    await db.flush()
    await db.refresh(new_issue, ['reporter', 'assignee'])
    
    return new_issue

@api_router.get("/issues/{issue_id}", response_model=IssueResponse)
async def get_issue(
    issue_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get issue details"""
    result = await db.execute(
        select(Issue)
        .options(selectinload(Issue.reporter), selectinload(Issue.assignee))
        .where(Issue.id == issue_id)
    )
    issue = result.scalar_one_or_none()
    
    if not issue:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Issue not found"
        )
    
    # Check project access
    if not await check_project_access(db, current_user.id, issue.project_id):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied to this issue"
        )
    
    return issue

@api_router.patch("/issues/{issue_id}", response_model=IssueResponse)
async def update_issue(
    issue_id: str,
    issue_data: IssueUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Update an issue"""
    result = await db.execute(select(Issue).where(Issue.id == issue_id))
    issue = result.scalar_one_or_none()
    
    if not issue:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Issue not found"
        )
    
    # Check maintainer access
    if not await check_maintainer_access(db, current_user.id, issue.project_id):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only maintainers can edit issues"
        )
    
    is_maintainer = await check_maintainer_access(db, current_user.id, issue.project_id)
    
    # Update fields
    if issue_data.title is not None:
        issue.title = issue_data.title
    if issue_data.description is not None:
        issue.description = issue_data.description
    if issue_data.priority is not None:
        issue.priority = issue_data.priority
    if issue_data.status is not None and is_maintainer:
        issue.status = issue_data.status
    if issue_data.assignee_id is not None and is_maintainer:
        # Convert empty string to None
        assignee_id = issue_data.assignee_id if issue_data.assignee_id else None
        
        # Validate assignee
        if assignee_id:
            result = await db.execute(select(User).where(User.id == assignee_id))
            assignee = result.scalar_one_or_none()
            
            if not assignee or not await check_project_access(db, assignee_id, issue.project_id):
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Invalid assignee"
                )
        issue.assignee_id = assignee_id
    
    await db.flush()
    await db.refresh(issue, ['reporter', 'assignee'])
    
    return issue

@api_router.delete("/issues/{issue_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_issue(
    issue_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Delete an issue"""
    result = await db.execute(select(Issue).where(Issue.id == issue_id))
    issue = result.scalar_one_or_none()
    
    if not issue:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Issue not found"
        )
    
    # Check project access
    if not await check_project_access(db, current_user.id, issue.project_id):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied to this issue"
        )
    
    # Only reporter or maintainer can delete
    is_maintainer = await check_maintainer_access(db, current_user.id, issue.project_id)
    is_reporter = issue.reporter_id == current_user.id
    
    if not is_maintainer and not is_reporter:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only the reporter or maintainers can delete this issue"
        )
    
    await db.delete(issue)
    
    return None

# ========== Comment Routes (Async) ==========

@api_router.get("/issues/{issue_id}/comments", response_model=List[CommentResponse])
async def list_comments(
    issue_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """List all comments for an issue"""
    result = await db.execute(select(Issue).where(Issue.id == issue_id))
    issue = result.scalar_one_or_none()
    
    if not issue:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Issue not found"
        )
    
    # Check project access
    if not await check_project_access(db, current_user.id, issue.project_id):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied to this issue"
        )
    
    result = await db.execute(
        select(Comment)
        .options(selectinload(Comment.author))
        .where(Comment.issue_id == issue_id)
        .order_by(Comment.created_at.asc())
    )
    comments = result.scalars().all()
    
    return comments

@api_router.post("/issues/{issue_id}/comments", response_model=CommentResponse, status_code=status.HTTP_201_CREATED)
async def create_comment(
    issue_id: str,
    comment_data: CommentCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Add a comment to an issue"""
    result = await db.execute(select(Issue).where(Issue.id == issue_id))
    issue = result.scalar_one_or_none()
    
    if not issue:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Issue not found"
        )
    
    # Check project access
    if not await check_project_access(db, current_user.id, issue.project_id):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied to this issue"
        )
    
    # Create comment
    new_comment = Comment(
        issue_id=issue_id,
        author_id=current_user.id,
        body=comment_data.body
    )
    db.add(new_comment)
    await db.flush()
    await db.refresh(new_comment, ['author'])
    
    return new_comment

# ========== Health Check ==========

@api_router.get("/")
async def root():
    return {"message": "IssueHub API is running (Async Mode)", "version": "2.0.0"}

# Include the router in the main app
app.include_router(api_router)
\

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)
