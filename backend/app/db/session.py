from collections.abc import Generator
from pathlib import Path
from urllib.parse import unquote

from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

from backend.app.core.config import get_settings

settings = get_settings()
database_url = settings.sqlalchemy_database_url

if database_url.startswith("sqlite"):
    sqlite_target = unquote(database_url.replace("sqlite+pysqlite:///", "", 1)).split("?", maxsplit=1)[0]
    if sqlite_target and sqlite_target != ":memory:":
        Path(sqlite_target).parent.mkdir(parents=True, exist_ok=True)
    engine = create_engine(
        database_url,
        pool_pre_ping=True,
        connect_args={"check_same_thread": False},
    )
else:
    engine = create_engine(database_url, pool_pre_ping=True)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
