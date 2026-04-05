from pydantic import BaseModel, EmailStr, Field
from datetime import datetime
from typing import Optional, List
from models import ProjectRole, IssueStatus, IssuePriority

# User Schemas
class UserBase(BaseModel):
    name: str
    email: EmailStr

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(UserBase):
    id: str
    created_at: datetime
    
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"

# Project Schemas
class ProjectBase(BaseModel):
    name: str
    key: str
    description: Optional[str] = None

class ProjectCreate(ProjectBase):
    pass

class ProjectUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None

class ProjectResponse(ProjectBase):
    id: str
    created_at: datetime
    
    class Config:
        from_attributes = True

class ProjectMemberAdd(BaseModel):
    email: EmailStr
    role: ProjectRole = ProjectRole.MEMBER

class ProjectMemberCreate(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: ProjectRole = ProjectRole.MEMBER


class ProjectMemberResponse(BaseModel):
    id: str
    user_id: str
    project_id: str
    role: ProjectRole
    user: UserResponse
    
    class Config:
        from_attributes = True

# Issue Schemas
class IssueBase(BaseModel):
    title: str
    description: Optional[str] = None
    priority: IssuePriority = IssuePriority.MEDIUM
    assignee_id: Optional[str] = None

class IssueCreate(IssueBase):
    pass

class IssueUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[IssueStatus] = None
    priority: Optional[IssuePriority] = None
    assignee_id: Optional[str] = None

class IssueResponse(IssueBase):
    id: str
    project_id: str
    status: IssueStatus
    reporter_id: Optional[str]
    created_at: datetime
    updated_at: datetime
    reporter: Optional[UserResponse] = None
    assignee: Optional[UserResponse] = None
    
    class Config:
        from_attributes = True

# Comment Schemas
class CommentCreate(BaseModel):
    body: str

class CommentResponse(BaseModel):
    id: str
    issue_id: str
    author_id: Optional[str]
    body: str
    created_at: datetime
    author: Optional[UserResponse] = None
    
    class Config:
        from_attributes = True
