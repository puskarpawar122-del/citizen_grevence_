from pydantic import BaseModel, Field
from typing import Optional

class LoginIn(BaseModel):
    username: str
    password: str
    totp_code: Optional[str] = None

class ComplaintIn(BaseModel):
    subject: str = Field(min_length=3, max_length=240)
    description: str = Field(min_length=5, max_length=10000)
    category: str = Field(min_length=2, max_length=100)
    department: str = Field(min_length=2, max_length=120)
    language: str = "auto"
    district: Optional[str] = None
    latitude: Optional[float] = Field(default=None, ge=-90, le=90)
    longitude: Optional[float] = Field(default=None, ge=-180, le=180)

class RecommendationIn(BaseModel):
    complaint_id: int
    rationale: str
    proposed_action: str

class ReviewIn(BaseModel):
    decision: str
