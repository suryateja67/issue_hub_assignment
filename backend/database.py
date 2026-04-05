from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.ext.declarative import declarative_base
# from sqlalchemy.pool import NullPool
import os
from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Load database URL from environment
database_url = os.environ['DATABASE_URL']

# Support both sync and async URL forms. If a sync PostgreSQL URL is provided, convert it to asyncpg.
if database_url.startswith('postgresql://') and '+asyncpg' not in database_url:
    ASYNC_DATABASE_URL = database_url.replace('postgresql://', 'postgresql+asyncpg://', 1)
else:
    ASYNC_DATABASE_URL = database_url

# Create async engine
engine = create_async_engine(
    ASYNC_DATABASE_URL,
    echo=False,
    future=True,
    pool_pre_ping=True,
    pool_size=10,
    max_overflow=20
)
# engine = create_async_engine(
#     ASYNC_DATABASE_URL,
#     echo=False,
#     future=True,
#     poolclass=NullPool,  # Disable connection pooling for testing
#     )

# Create async session factory
AsyncSessionLocal = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False,
)

# Create sync engine/session for scripts (seed, migrations, one-off tools)
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

SYNC_DATABASE_URL = (
    database_url.replace('postgresql+asyncpg://', 'postgresql://', 1)
    if database_url.startswith('postgresql+asyncpg://')
    else database_url
)

SyncEngine = create_engine(
    SYNC_DATABASE_URL,
    echo=False,
    future=True,
    pool_pre_ping=True,
)

SessionLocal = sessionmaker(
    bind=SyncEngine,
    autocommit=False,
    autoflush=False,
    expire_on_commit=False,
)

Base = declarative_base()

async def get_db():
    """Async database session dependency"""
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()

async def init_db():
    """Initialize database tables"""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
