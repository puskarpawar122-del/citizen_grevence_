import os
from pathlib import Path
import sys

PROJECT_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PROJECT_ROOT))

# Isolated local test database and non-production secret; never use these in deployment.
os.environ.setdefault("APP_ENV", "development")
os.environ.setdefault("DATABASE_URL", "sqlite:///./data/test_grievance.db")
os.environ.setdefault("APP_SECRET_KEY", "test-only-secret-do-not-use-in-production")
