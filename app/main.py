import csv, io
from datetime import datetime, timezone
from fastapi import FastAPI, Depends, HTTPException, UploadFile, File, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import pyotp
from app.config import settings
from app.db import Base, engine, get_db, SessionLocal
from app.models import User, Complaint, Recommendation, Intervention, AuditEvent
from app.schemas import ComplaintIn, RecommendationIn, ReviewIn, LoginIn
from app.security import hash_password, verify_password, issue_token, current_user, require_roles
from app.nlp import detect_language, explain_similarity

app = FastAPI(title="Grievance Intelligence AI API", version="2.0.0")
origins = [x.strip() for x in settings.cors_origins.split(",") if x.strip()]
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_credentials=False,
                   allow_methods=["GET","POST","OPTIONS"], allow_headers=["Authorization","Content-Type"])

def audit(db, actor, event, resource_type, resource_id=None, detail=""):
    db.add(AuditEvent(actor_id=actor.id if actor else None, event=event,
                      resource_type=resource_type, resource_id=str(resource_id) if resource_id else None,
                      detail=detail[:1000]))
    db.commit()

def seed():
    Base.metadata.create_all(bind=engine)
    if settings.app_env.lower() != "development":
        return
    db = SessionLocal()
    try:
        for username, password, role in [
            ("admin", "ChangeMe-Admin-123!", "admin"),
            ("analyst", "ChangeMe-Analyst-123!", "analyst"),
            ("reviewer", "ChangeMe-Reviewer-123!", "reviewer"),
        ]:
            if not db.query(User).filter_by(username=username).first():
                db.add(User(username=username, password_hash=hash_password(password), role=role))
        db.commit()
        if db.query(Complaint).count() == 0:
            demo = [
                Complaint(subject="Water supply interruption", description="Water supply has been interrupted for three days in the ward.", category="Water", department="Public Works", language="en", district="Indore", latitude=22.7196, longitude=75.8577, created_by=1),
                Complaint(subject="पानी की आपूर्ति बंद", description="तीन दिनों से इलाके में पानी की आपूर्ति बंद है।", category="Water", department="Public Works", language="hi", district="Indore", latitude=22.7200, longitude=75.8580, created_by=1),
                Complaint(subject="Streetlight not working", description="Streetlight near the public park is not working.", category="Electricity", department="Electrical", language="en", district="Indore", latitude=22.7210, longitude=75.8590, created_by=1),
                Complaint(subject="कचरा संग्रहण नहीं हुआ", description="दो दिनों से गली में कचरा संग्रहण नहीं हुआ है।", category="Sanitation", department="Municipal Services", language="hi", district="Indore", latitude=22.7178, longitude=75.8545, created_by=1),
                Complaint(subject="Drain overflow after rain", description="Drain is overflowing near the market after rainfall.", category="Drainage", department="Public Works", language="en", district="Ujjain", latitude=23.1765, longitude=75.7885, created_by=1),
                Complaint(subject="Water pressure is low", description="Low water pressure reported in nearby residential streets.", category="Water", department="Public Works", language="en", district="Bhopal", latitude=23.2599, longitude=77.4126, created_by=1),
            ]
            db.add_all(demo)
            db.commit()
    finally:
        db.close()

@app.on_event("startup")
def startup():
    if settings.app_env != "development":
        if settings.app_secret_key == "unsafe-development-secret" or len(settings.app_secret_key) < 32:
            raise RuntimeError("Set APP_SECRET_KEY to a unique random value of at least 32 characters outside development.")
        if settings.app_env == "production" and settings.database_url.startswith("sqlite"):
            raise RuntimeError("Production requires a persistent database; configure DATABASE_URL (for example PostgreSQL).")
    seed()

@app.get("/", tags=["system"])
def root():
    """Service discovery endpoint; API documentation lives at /docs."""
    return {"service": "Grievance Intelligence AI API", "version": "2.0.0", "docs": "/docs", "health": "/health"}

@app.get("/health", tags=["system"])
def health():
    return {"status":"ok", "environment":settings.app_env, "prototype":True, "version":"2.0.0"}

@app.post("/auth/login")
def login(data: LoginIn, db: Session = Depends(get_db)):
    user = db.query(User).filter_by(username=data.username).first()
    if not user or not user.is_active or not verify_password(data.password, user.password_hash):
        audit(db, user, "login_failed", "user", user.id if user else None)
        raise HTTPException(status_code=401, detail="Invalid credentials")
    if user.mfa_enabled:
        if not data.totp_code or not pyotp.TOTP(user.totp_secret).verify(data.totp_code, valid_window=1):
            audit(db, user, "mfa_failed", "user", user.id)
            raise HTTPException(status_code=401, detail="MFA verification required")
    token = issue_token(user)
    audit(db, user, "login_success", "user", user.id)
    return {"access_token":token, "token_type":"bearer", "role":user.role}

@app.post("/auth/logout")
def logout(user: User = Depends(current_user), db: Session = Depends(get_db)):
    audit(db, user, "logout", "user", user.id)
    return {"message":"Logged out; discard the bearer token on the client."}

@app.post("/auth/mfa/enroll")
def mfa_enroll(user: User = Depends(current_user), db: Session = Depends(get_db)):
    if user.mfa_enabled:
        raise HTTPException(409, "MFA already enabled")
    secret = pyotp.random_base32()
    user.totp_secret = secret
    db.commit()
    audit(db, user, "mfa_enrollment_started", "user", user.id)
    return {"secret":secret, "otpauth_uri":pyotp.TOTP(secret).provisioning_uri(user.username, issuer_name=settings.totp_issuer),
            "warning":"Prototype only. Protect this secret and do not expose it in shared environments."}

@app.post("/auth/mfa/confirm")
def mfa_confirm(code: str, user: User = Depends(current_user), db: Session = Depends(get_db)):
    if not user.totp_secret or not pyotp.TOTP(user.totp_secret).verify(code, valid_window=1):
        raise HTTPException(400, "Invalid MFA code")
    user.mfa_enabled = True
    db.commit()
    audit(db, user, "mfa_enabled", "user", user.id)
    return {"mfa_enabled":True}

@app.get("/auth/me")
def me(user: User = Depends(current_user)):
    return {"id":user.id, "username":user.username, "role":user.role, "mfa_enabled":user.mfa_enabled}

@app.post("/complaints", status_code=201)
def create_complaint(data: ComplaintIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    lang = detect_language(data.subject + " " + data.description) if data.language == "auto" else data.language
    c = Complaint(**data.model_dump(exclude={"language"}), language=lang, created_by=user.id)
    db.add(c); db.commit(); db.refresh(c)
    audit(db, user, "complaint_created", "complaint", c.id)
    return {"id":c.id, "status":c.status, "language":c.language}

@app.get("/complaints")
def list_complaints(
    limit: int = Query(default=50, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
):
    """Return a bounded page of complaints, newest first.

    The response remains a JSON array for compatibility with the existing frontend.
    Use `limit` (1-100) and `offset` (0 or greater) to navigate pages.
    """
    # Least-privilege visibility: operational roles may review all records;
    # any future citizen/standard role is restricted to complaints they created.
    query = db.query(Complaint)
    if user.role not in {"admin", "analyst", "reviewer"}:
        query = query.filter(Complaint.created_by == user.id)
    rows = (query.order_by(Complaint.created_at.desc(), Complaint.id.desc())
            .offset(offset).limit(limit).all())
    return [{"id":c.id,"subject":c.subject,"description":c.description,"category":c.category,
             "department":c.department,"language":c.language,"district":c.district,
             "latitude":c.latitude,"longitude":c.longitude,"status":c.status,
             "created_at":c.created_at} for c in rows]

@app.post("/complaints/import-csv")
async def import_csv(file: UploadFile = File(...), user: User = Depends(require_roles("admin","analyst")), db: Session = Depends(get_db)):
    if not file.filename.lower().endswith(".csv"):
        raise HTTPException(400, "CSV file required")
    raw = await file.read()
    if len(raw) > 2_000_000:
        raise HTTPException(413, "CSV exceeds 2 MB prototype limit")
    try:
        reader = csv.DictReader(io.StringIO(raw.decode("utf-8-sig")))
        required = {"subject","description","category","department"}
        if not required.issubset(set(reader.fieldnames or [])):
            raise ValueError("Missing required columns")
        added = 0
        for row_number, row in enumerate(reader, start=2):
            if row_number > 5001:
                raise ValueError("CSV exceeds the 5,000-row import limit")
            subject = (row.get("subject") or "").strip()
            description = (row.get("description") or "").strip()
            if not subject or not description:
                continue
            latitude = float(row["latitude"]) if row.get("latitude", "").strip() else None
            longitude = float(row["longitude"]) if row.get("longitude", "").strip() else None
            if (latitude is None) != (longitude is None):
                raise ValueError(f"row {row_number}: latitude and longitude must be provided together")
            if latitude is not None and not (-90 <= latitude <= 90 and -180 <= longitude <= 180):
                raise ValueError(f"row {row_number}: coordinates are outside valid ranges")
            db.add(Complaint(subject=subject[:240], description=description[:10000],
                category=(row.get("category") or "Other").strip()[:100],
                department=(row.get("department") or "Unassigned").strip()[:120],
                language=(row.get("language") or detect_language(description)).strip()[:8],
                district=((row.get("district") or "").strip() or None),
                latitude=latitude, longitude=longitude, created_by=user.id))
            added += 1
        db.commit()
    except (UnicodeDecodeError, csv.Error, ValueError) as exc:
        db.rollback()
        raise HTTPException(400, f"Invalid CSV: {exc}")
    audit(db, user, "csv_import", "complaint", detail=f"rows_added={added}")
    return {"imported":added, "synthetic_data_warning":"Confirm authorization and data minimization before import."}

@app.get("/analytics/duplicates")
def duplicates(threshold: float = 0.35, user: User = Depends(require_roles("admin","analyst","reviewer")), db: Session = Depends(get_db)):
    if not 0.0 <= threshold <= 1.0:
        raise HTTPException(400, "threshold must be between 0 and 1")
    rows = db.query(Complaint).order_by(Complaint.id.desc()).limit(300).all()
    results = []
    for i, a in enumerate(rows):
        for b in rows[i+1:]:
            if a.category == b.category and a.department == b.department:
                evidence = explain_similarity(a.subject+" "+a.description, b.subject+" "+b.description)
                if evidence["similarity"] >= threshold:
                    results.append({"complaint_a":a.id,"complaint_b":b.id,
                                    "subject_a":a.subject,"subject_b":b.subject,
                                    **evidence, "human_review_required":True})
    return {"method":"token_cosine_lexical_baseline","threshold":threshold,"matches":results[:500],
            "caveat":"Matching terms explain lexical overlap only. Bands are heuristic, not calibrated probabilities. Similarity is not proof of duplication; human review is required."}

@app.get("/analytics/root-causes")
def root_causes(user: User = Depends(require_roles("admin","analyst","reviewer")), db: Session = Depends(get_db)):
    rows = db.query(Complaint).all()
    groups = {}
    for c in rows:
        key = (c.department, c.category)
        groups.setdefault(key, []).append(c.id)
    return {"method":"department_category_grouping_baseline",
            "groups":[{"department":k[0],"category":k[1],"count":len(v),"complaint_ids":v} for k,v in groups.items()],
            "caveat":"Operational buckets, not validated causal clusters."}

@app.post("/recommendations", status_code=201)
def propose_recommendation(data: RecommendationIn, user: User = Depends(require_roles("admin","analyst")), db: Session = Depends(get_db)):
    if not db.get(Complaint, data.complaint_id):
        raise HTTPException(404, "Complaint not found")
    rec = Recommendation(**data.model_dump())
    db.add(rec); db.commit(); db.refresh(rec)
    audit(db, user, "recommendation_proposed", "recommendation", rec.id)
    return {"id":rec.id,"status":rec.status,"human_approval_required":True}

@app.get("/recommendations")
def list_recommendations(user: User = Depends(require_roles("admin","analyst","reviewer")), db: Session = Depends(get_db)):
    rows = db.query(Recommendation).order_by(Recommendation.id.desc()).limit(300).all()
    return [{"id":r.id,"complaint_id":r.complaint_id,"rationale":r.rationale,"proposed_action":r.proposed_action,
             "status":r.status,"reviewed_by":r.reviewed_by,"reviewed_at":r.reviewed_at} for r in rows]

@app.post("/recommendations/{recommendation_id}/review")
def review_recommendation(recommendation_id: int, data: ReviewIn, user: User = Depends(require_roles("admin","reviewer")), db: Session = Depends(get_db)):
    rec = db.get(Recommendation, recommendation_id)
    if not rec: raise HTTPException(404, "Recommendation not found")
    if rec.status != "pending": raise HTTPException(409, "Already reviewed")
    if data.decision not in {"approved","rejected"}: raise HTTPException(400, "Decision must be approved or rejected")
    rec.status=data.decision; rec.reviewed_by=user.id; rec.reviewed_at=datetime.now(timezone.utc)
    db.commit(); audit(db, user, "recommendation_"+data.decision, "recommendation", rec.id)
    return {"id":rec.id,"status":rec.status}

@app.get("/interventions")
def list_interventions(user: User = Depends(require_roles("admin","analyst","reviewer")), db: Session = Depends(get_db)):
    rows=db.query(Intervention).order_by(Intervention.id.desc()).limit(300).all()
    return [{"id":x.id,"complaint_id":x.complaint_id,"action":x.action,"outcome":x.outcome,
             "completed":x.completed,"created_at":x.created_at} for x in rows]

@app.post("/interventions", status_code=201)
def create_intervention(complaint_id: int, action: str, user: User = Depends(require_roles("admin","analyst","reviewer")), db: Session = Depends(get_db)):
    if not db.get(Complaint, complaint_id): raise HTTPException(404, "Complaint not found")
    item=Intervention(complaint_id=complaint_id, action=action[:2000])
    db.add(item); db.commit(); db.refresh(item); audit(db,user,"intervention_created","intervention",item.id)
    return {"id":item.id,"completed":item.completed}

@app.post("/interventions/{intervention_id}/complete")
def complete_intervention(intervention_id: int, outcome: str, user: User = Depends(require_roles("admin","reviewer")), db: Session = Depends(get_db)):
    item=db.get(Intervention, intervention_id)
    if not item: raise HTTPException(404,"Intervention not found")
    item.completed=True; item.outcome=outcome[:2000]; db.commit()
    audit(db,user,"intervention_completed","intervention",item.id)
    return {"id":item.id,"completed":True}

@app.get("/reports/impact")
def impact_report(user: User = Depends(require_roles("admin","analyst","reviewer")), db: Session = Depends(get_db)):
    total=db.query(Complaint).count()
    open_count=db.query(Complaint).filter(Complaint.status=="received").count()
    interventions=db.query(Intervention).count()
    completed=db.query(Intervention).filter(Intervention.completed.is_(True)).count()
    return {"complaints_total":total,"complaints_received":open_count,"interventions_total":interventions,
            "interventions_completed":completed,"completion_rate":round(completed/interventions,3) if interventions else None,
            "interpretation":"Descriptive operational metrics only; not causal impact evidence."}

@app.get("/audit")
def audit_log(user: User = Depends(require_roles("admin")), db: Session = Depends(get_db)):
    rows=db.query(AuditEvent).order_by(AuditEvent.id.desc()).limit(500).all()
    return [{"id":x.id,"actor_id":x.actor_id,"event":x.event,"resource_type":x.resource_type,
             "resource_id":x.resource_id,"created_at":x.created_at} for x in rows]
