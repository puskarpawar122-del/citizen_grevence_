# Database ER Diagram

```mermaid
erDiagram
  USERS ||--o{ COMPLAINTS : creates
  USERS ||--o{ AUDIT_EVENTS : performs
  USERS ||--o{ RECOMMENDATIONS : reviews
  COMPLAINTS ||--o{ RECOMMENDATIONS : receives
  COMPLAINTS ||--o{ INTERVENTIONS : tracks
  USERS {
    int id PK
    string username
    string password_hash
    string role
    boolean mfa_enabled
  }
  COMPLAINTS {
    int id PK
    string subject
    text description
    string category
    string department
    string language
    string district
    float latitude
    float longitude
    string status
    int created_by FK
  }
  RECOMMENDATIONS {
    int id PK
    int complaint_id FK
    text rationale
    text proposed_action
    string status
    int reviewed_by FK
  }
  INTERVENTIONS {
    int id PK
    int complaint_id FK
    text action
    text outcome
    boolean completed
  }
  AUDIT_EVENTS {
    int id PK
    int actor_id FK
    string event
    string resource_type
    string resource_id
  }
```

Prototype schema is created on startup for convenience. Replace this with versioned Alembic migrations before production.
