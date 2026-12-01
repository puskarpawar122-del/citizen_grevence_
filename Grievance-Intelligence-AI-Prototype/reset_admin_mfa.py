from app.db import SessionLocal
from app.models import User

db = SessionLocal()
try:
    user = db.query(User).filter_by(username="admin").first()
    if user is None:
        print("Admin account not found")
    else:
        user.mfa_enabled = False
        user.totp_secret = None
        db.commit()
        print("SUCCESS: Admin MFA reset. Existing complaints are preserved.")
finally:
    db.close()
