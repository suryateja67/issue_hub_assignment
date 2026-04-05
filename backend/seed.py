"""
Seed script to create demo data for IssueHub
Creates 2 projects with sample issues and comments
"""

from database import SessionLocal
from models import User, Project, ProjectMember, Issue, Comment, ProjectRole, IssueStatus, IssuePriority
from auth import get_password_hash

def seed_data():
    db = SessionLocal()
    
    try:
        # Clear existing data (optional - comment out if you want to keep existing data)
        print("Clearing existing data...")
        db.query(Comment).delete()
        db.query(Issue).delete()
        db.query(ProjectMember).delete()
        db.query(Project).delete()
        db.query(User).delete()
        db.commit()
        
        # Create users
        print("Creating users...")
        users = [
            User(
                name="Alice Johnson",
                email="alice@example.com",
                password_hash=get_password_hash("password123")
            ),
            User(
                name="Bob Smith",
                email="bob@example.com",
                password_hash=get_password_hash("password123")
            ),
            User(
                name="Charlie Davis",
                email="charlie@example.com",
                password_hash=get_password_hash("password123")
            ),
            User(
                name="Diana Wilson",
                email="diana@example.com",
                password_hash=get_password_hash("password123")
            ),
        ]
        
        for user in users:
            db.add(user)
        db.commit()
        
        for user in users:
            db.refresh(user)
        
        print(f"Created {len(users)} users")
        
        # Create projects
        print("Creating projects...")
        project1 = Project(
            name="Web Application",
            key="WEB",
            description="Main web application project"
        )
        project2 = Project(
            name="Mobile App",
            key="MOB",
            description="iOS and Android mobile application"
        )
        
        db.add(project1)
        db.add(project2)
        db.commit()
        db.refresh(project1)
        db.refresh(project2)
        
        print("Created 2 projects")
        
        # Add members to projects
        print("Adding project members...")
        # Project 1: Alice is maintainer, Bob and Charlie are members
        db.add(ProjectMember(project_id=project1.id, user_id=users[0].id, role=ProjectRole.MAINTAINER))
        db.add(ProjectMember(project_id=project1.id, user_id=users[1].id, role=ProjectRole.MEMBER))
        db.add(ProjectMember(project_id=project1.id, user_id=users[2].id, role=ProjectRole.MEMBER))
        
        # Project 2: Bob is maintainer, Alice and Diana are members
        db.add(ProjectMember(project_id=project2.id, user_id=users[1].id, role=ProjectRole.MAINTAINER))
        db.add(ProjectMember(project_id=project2.id, user_id=users[0].id, role=ProjectRole.MEMBER))
        db.add(ProjectMember(project_id=project2.id, user_id=users[3].id, role=ProjectRole.MEMBER))
        
        db.commit()
        
        # Create issues for Project 1
        print("Creating issues...")
        issues_p1 = [
            Issue(
                project_id=project1.id,
                title="Login page not responsive on mobile",
                description="The login page layout breaks on screens smaller than 768px. Need to fix CSS.",
                status=IssueStatus.OPEN,
                priority=IssuePriority.HIGH,
                reporter_id=users[0].id,
                assignee_id=users[1].id
            ),
            Issue(
                project_id=project1.id,
                title="Add password reset functionality",
                description="Users need ability to reset forgotten passwords via email link.",
                status=IssueStatus.IN_PROGRESS,
                priority=IssuePriority.MEDIUM,
                reporter_id=users[1].id,
                assignee_id=users[2].id
            ),
            Issue(
                project_id=project1.id,
                title="Dashboard loading very slowly",
                description="Dashboard takes 5+ seconds to load. Need to optimize database queries.",
                status=IssueStatus.OPEN,
                priority=IssuePriority.CRITICAL,
                reporter_id=users[2].id,
                assignee_id=users[0].id
            ),
            Issue(
                project_id=project1.id,
                title="Add dark mode theme",
                description="Implement dark mode theme option in user settings.",
                status=IssueStatus.OPEN,
                priority=IssuePriority.LOW,
                reporter_id=users[0].id,
                assignee_id=None
            ),
            Issue(
                project_id=project1.id,
                title="File upload validation missing",
                description="Need to validate file types and sizes on upload. Currently accepts any file.",
                status=IssueStatus.RESOLVED,
                priority=IssuePriority.HIGH,
                reporter_id=users[1].id,
                assignee_id=users[1].id
            ),
            Issue(
                project_id=project1.id,
                title="Export data to CSV feature",
                description="Add ability to export user data and reports to CSV format.",
                status=IssueStatus.OPEN,
                priority=IssuePriority.MEDIUM,
                reporter_id=users[2].id,
                assignee_id=None
            ),
            Issue(
                project_id=project1.id,
                title="Email notifications not working",
                description="Users are not receiving email notifications for important events.",
                status=IssueStatus.IN_PROGRESS,
                priority=IssuePriority.HIGH,
                reporter_id=users[0].id,
                assignee_id=users[2].id
            ),
            Issue(
                project_id=project1.id,
                title="Update footer links",
                description="Footer links to privacy policy and terms are outdated.",
                status=IssueStatus.CLOSED,
                priority=IssuePriority.LOW,
                reporter_id=users[1].id,
                assignee_id=users[1].id
            ),
        ]
        
        # Create issues for Project 2
        issues_p2 = [
            Issue(
                project_id=project2.id,
                title="App crashes on iOS 17",
                description="App crashes immediately after launch on iOS 17 devices.",
                status=IssueStatus.OPEN,
                priority=IssuePriority.CRITICAL,
                reporter_id=users[1].id,
                assignee_id=users[0].id
            ),
            Issue(
                project_id=project2.id,
                title="Add biometric authentication",
                description="Implement Face ID and fingerprint authentication support.",
                status=IssueStatus.IN_PROGRESS,
                priority=IssuePriority.MEDIUM,
                reporter_id=users[0].id,
                assignee_id=users[3].id
            ),
            Issue(
                project_id=project2.id,
                title="Push notifications delay",
                description="Push notifications arrive 2-3 minutes late.",
                status=IssueStatus.OPEN,
                priority=IssuePriority.HIGH,
                reporter_id=users[3].id,
                assignee_id=users[1].id
            ),
            Issue(
                project_id=project2.id,
                title="Improve app icon design",
                description="Current app icon needs to be more modern and eye-catching.",
                status=IssueStatus.OPEN,
                priority=IssuePriority.LOW,
                reporter_id=users[1].id,
                assignee_id=None
            ),
            Issue(
                project_id=project2.id,
                title="Offline mode support",
                description="App should work in offline mode and sync when connection is restored.",
                status=IssueStatus.OPEN,
                priority=IssuePriority.MEDIUM,
                reporter_id=users[0].id,
                assignee_id=None
            ),
            Issue(
                project_id=project2.id,
                title="Battery drain issue",
                description="App consuming excessive battery in background.",
                status=IssueStatus.RESOLVED,
                priority=IssuePriority.HIGH,
                reporter_id=users[3].id,
                assignee_id=users[1].id
            ),
        ]
        
        all_issues = issues_p1 + issues_p2
        for issue in all_issues:
            db.add(issue)
        
        db.commit()
        
        for issue in all_issues:
            db.refresh(issue)
        
        print(f"Created {len(all_issues)} issues")
        
        # Create comments for some issues
        print("Creating comments...")
        comments = [
            Comment(
                issue_id=issues_p1[0].id,
                author_id=users[1].id,
                body="I'll look into this. Probably need to adjust the media queries."
            ),
            Comment(
                issue_id=issues_p1[0].id,
                author_id=users[0].id,
                body="Thanks! Let me know if you need any design assets."
            ),
            Comment(
                issue_id=issues_p1[1].id,
                author_id=users[2].id,
                body="Working on this now. Should have a PR ready by tomorrow."
            ),
            Comment(
                issue_id=issues_p1[2].id,
                author_id=users[0].id,
                body="The main bottleneck is the users query. I'll add some indexes."
            ),
            Comment(
                issue_id=issues_p1[2].id,
                author_id=users[2].id,
                body="Also consider implementing pagination for the activity feed."
            ),
            Comment(
                issue_id=issues_p2[0].id,
                author_id=users[0].id,
                body="This is critical. I'll prioritize this today."
            ),
            Comment(
                issue_id=issues_p2[0].id,
                author_id=users[1].id,
                body="Thanks! The crash logs are attached in the description."
            ),
            Comment(
                issue_id=issues_p2[1].id,
                author_id=users[3].id,
                body="I've implemented Face ID support. Testing on multiple devices now."
            ),
        ]
        
        for comment in comments:
            db.add(comment)
        
        db.commit()
        print(f"Created {len(comments)} comments")
        
        print("\n✅ Seed data created successfully!")
        print("\n📝 Demo credentials:")
        print("=" * 50)
        print("Email: alice@example.com | Password: password123")
        print("Email: bob@example.com   | Password: password123")
        print("Email: charlie@example.com | Password: password123")
        print("Email: diana@example.com | Password: password123")
        print("=" * 50)
        
    except Exception as e:
        print(f"❌ Error: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_data()
