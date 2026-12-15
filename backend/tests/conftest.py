"""Shared pytest fixtures for NagrikSetu backend tests."""

import os
import tempfile
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.core.config import get_settings
from app.database.seed import run_seed
from app.database.session import Base, get_db
from app.main import app


@pytest.fixture()
def test_db(monkeypatch):
    monkeypatch.setenv("ADMIN_BOOTSTRAP_EMAIL", "admin@nagriksetu.org")
    monkeypatch.setenv("ADMIN_BOOTSTRAP_PASSWORD", "TestAdminPass123!")
    monkeypatch.setenv("RATE_LIMIT_ENABLED", "false")
    get_settings.cache_clear()

    fd, path = tempfile.mkstemp(suffix=".db")
    os.close(fd)
    engine = create_engine(f"sqlite:///{path}", connect_args={"check_same_thread": False})
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    Base.metadata.create_all(bind=engine)

    db = TestingSessionLocal()
    run_seed(db)
    db.close()

    def override_get_db():
        session = TestingSessionLocal()
        try:
            yield session
        finally:
            session.close()

    app.dependency_overrides[get_db] = override_get_db
    yield TestingSessionLocal
    app.dependency_overrides.clear()
    engine.dispose()
    if os.path.exists(path):
        os.remove(path)
    get_settings.cache_clear()


@pytest.fixture()
def client(test_db):
    return TestClient(app)
