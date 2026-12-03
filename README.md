# CyberGuard: Personal Cyber Hygiene Dashboard

CyberGuard is a full-stack personal cybersecurity awareness and cyber-hygiene assessment platform built as a clean, realistic, and highly functional college-level mini project. It helps users understand their digital safety habits, identify vulnerabilities across accounts and devices, calculate a weighted Cyber Hygiene Score (0–100), evaluate password entropy client-side without data transmission, practice phishing detection with interactive scenario simulations, and maintain a personal security checklist.

---

## Key Features

- **Personal Cyber Hygiene Assessment**: 21-question structured questionnaire spanning 5 core security categories (Passwords, Accounts, Devices, Phishing, and Safe Browsing).
- **Weighted Scoring Engine**: Calculates category scores and an aggregated weighted index:
  $$\text{Score} = (0.25 \times \text{Password}) + (0.25 \times \text{Account}) + (0.20 \times \text{Device}) + (0.20 \times \text{Phishing}) + (0.10 \times \text{Browsing})$$
- **Zero-Knowledge Password Strength Checker**: 100% in-browser password evaluation calculating Shannon entropy in bits, brute-force crack time estimates, pattern checks (sequential keys, dictionary patterns, repeated characters), and an integrated random passphrase generator with zero network requests.
- **Phishing Awareness Simulator**: 10 high-realism safe fictional scenarios covering Business Email Compromise (BEC), lookalike domains, double file extensions (`.pdf.exe`), smishing, captive portal theft, and tech-support scams with instant explanations and actionable security tips.
- **Personal Security Checklist**: 12 foundational security habits with category filtering, real-time completion tracking, and persistent database synchronization per user.
- **Dynamic Recommendation Engine**: Rule-based system that analyzes specific assessment vulnerabilities and generates prioritized (High / Medium / Low) remediation steps.
- **Evaluation History & Trend Charts**: Interactive Chart.js line charts tracking score improvement across assessment attempts over time.
- **Strict Data Isolation**: Enforced multi-tenant JWT authorization ensuring users can only access and modify their own records.
- **User Profile Management**: Account statistics, display name editing, and secure password updating.

---

## Technology Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18 (SPA), Vanilla CSS3 Design System, Chart.js 4, Lucide Icons |
| **Backend** | Python 3, Flask REST API, Flask-CORS, PyJWT |
| **Database** | SQLite, SQLAlchemy ORM (compatible with MySQL/PostgreSQL) |
| **Security** | PBKDF2 / Werkzeug password hashing, JWT bearer tokens, zero-knowledge browser evaluation |
| **Testing** | Pytest test suite (13 automated unit & integration tests) |

---

## Application Architecture

```
User (Browser)
   │
   ├── [React 18 Single Page Application]
   │     ├── Zero-Knowledge Local Password Checker (No Network Calls)
   │     ├── Chart.js Dynamic Visualizations
   │     └── Glassmorphism Modern Cybersecurity Theme
   │
   ▼  (REST API with JWT Authorization Bearer Tokens)
Flask REST API Backend (app.py)
   ├── Auth Service (PBKDF2 Password Hashing & JWT Validation)
   ├── Cyber Hygiene Scoring Engine (Deterministic Weighted Formula)
   ├── Recommendation Engine (Rule-based Action Item Generator)
   ├── Security Checklist State Controller
   └── Phishing Quiz Evaluator
   │
   ▼  (SQLAlchemy ORM)
SQLite Database (cyberguard.db)
   ├── users
   ├── assessments & assessment_answers
   ├── checklist_items
   └── quiz_results & quiz_answers
```

---

## Database Schema

```mermaid
erDiagram
    USERS ||--o{ ASSESSMENTS : has
    USERS ||--o{ CHECKLIST_ITEMS : maintains
    USERS ||--o{ QUIZ_RESULTS : takes
    ASSESSMENTS ||--o{ ASSESSMENT_ANSWERS : contains
    QUIZ_RESULTS ||--o{ QUIZ_ANSWERS : contains

    USERS {
        int id PK
        string name
        string email UK
        string password_hash
        datetime created_at
    }

    ASSESSMENTS {
        int id PK
        int user_id FK
        float password_score
        float account_score
        float device_score
        float phishing_score
        float browsing_score
        float overall_score
        string status_level
        datetime created_at
    }

    ASSESSMENT_ANSWERS {
        int id PK
        int assessment_id FK
        string question_id
        string category
        string selected_choice
        float score_value
    }

    CHECKLIST_ITEMS {
        int id PK
        int user_id FK
        string item_key
        string title
        string category
        string description
        boolean completed
        datetime updated_at
    }

    QUIZ_RESULTS {
        int id PK
        int user_id FK
        int score
        int total_questions
        float percentage
        datetime created_at
    }

    QUIZ_ANSWERS {
        int id PK
        int quiz_result_id FK
        int question_id
        int selected_option
        boolean is_correct
    }
```

---

## REST API Endpoints

### Authentication
- `POST /api/auth/register` — Register new user and initialize default 12 checklist items
- `POST /api/auth/login` — Authenticate credentials and receive JWT bearer token
- `GET /api/auth/me` — Retrieve current authenticated user profile
- `POST /api/auth/logout` — Invalidate user session
- `PUT /api/auth/password` — Update user password

### Dashboard & Analytics
- `GET /api/dashboard` — Aggregated score metrics, category breakdown, checklist progress, quiz summary, and top recommendations preview

### Assessment
- `GET /api/assessment/questions` — List of 21 categorized assessment questions
- `POST /api/assessment/submit` — Submit answers, calculate category scores, and save assessment
- `GET /api/assessment/history` — List chronological assessment progression and delta scores
- `GET /api/assessment/<id>` — Retrieve full category breakdown and answers for a specific assessment

### Security Checklist
- `GET /api/checklist` — Retrieve user's 12 security habits and completion percentage
- `PUT /api/checklist/<id>` — Toggle item completion status
- `POST /api/checklist/reset` — Reset checklist to initial state

### Phishing Quiz
- `GET /api/quiz/questions` — Retrieve 10 fictional phishing scenario questions
- `POST /api/quiz/submit` — Submit quiz answers, receive instant score, and view in-depth explanations
- `GET /api/quiz/history` — View past quiz attempts and high scores

### Recommendations & Profile
- `GET /api/recommendations` — Fetch dynamic recommendations filtered by priority
- `GET /api/profile` — Get account statistics and security history
- `PUT /api/profile` — Update user display name

---

## Installation & Setup

### Prerequisites
- Python 3.10+ installed

### 1. Clone or Open Project Directory
```bash
cd C:\Users\nehas\.gemini\antigravity\scratch\cyberguard
```

### 2. Install Python Dependencies
```bash
pip install -r requirements.txt
```

### 3. Initialize & Seed Demo Database (Optional)
```bash
python backend/services/seed_db.py
```

### 4. Run the Application
```bash
python backend/app.py
```

Open your browser and navigate to:
**`http://127.0.0.1:5000`**

---

## Demo Credentials (Local Testing)

For immediate testing, a seeded local demo account is available:

- **Email**: `demo@cyberguard.local`
- **Password**: `CyberGuard2026!`

Alternatively, you can register a new account on the registration page (`/register`).

---

## Running Automated Tests

Run the full pytest suite covering authentication, scoring algorithms, checklist operations, quiz validation, and user isolation:

```bash
python -m pytest backend/tests -v
```

**Expected output:**
```
13 passed in 2.8s (100% passing)
```

---

## Project Structure

```
cyberguard/
├── backend/
│   ├── app.py                      # Flask app factory, static SPA router & API blueprints
│   ├── config.py                   # Configuration & JWT Secret Key Management
│   ├── database/
│   │   ├── __init__.py
│   │   ├── db.py                   # SQLAlchemy instance
│   │   └── cyberguard.db           # SQLite Database file
│   ├── models/
│   │   ├── __init__.py
│   │   ├── user.py                 # User model with Werkzeug password hashing
│   │   ├── assessment.py           # Assessment & AssessmentAnswer models
│   │   ├── checklist.py            # ChecklistItem model
│   │   └── quiz.py                 # QuizResult & QuizAnswer models
│   ├── routes/
│   │   ├── __init__.py
│   │   ├── auth.py                 # /api/auth routes
│   │   ├── dashboard.py            # /api/dashboard routes
│   │   ├── assessment.py           # /api/assessment routes
│   │   ├── checklist.py            # /api/checklist routes
│   │   ├── quiz.py                 # /api/quiz routes
│   │   ├── recommendations.py      # /api/recommendations routes
│   │   └── profile.py              # /api/profile routes
│   ├── services/
│   │   ├── __init__.py
│   │   ├── scoring_engine.py       # Weighted scoring engine & status tiers
│   │   ├── recommendation_engine.py# Dynamic priority recommendation generator
│   │   ├── seed_data.py            # Assessment questions, scenarios & checklist seed
│   │   └── seed_db.py              # Database seeding script for local demo user
│   ├── utils/
│   │   ├── __init__.py
│   │   └── auth_middleware.py      # JWT authentication and route protection decorator
│   └── tests/
│       ├── __init__.py
│       ├── conftest.py             # Pytest fixtures and test client
│       ├── test_auth.py            # Authentication & JWT unit tests
│       ├── test_scoring.py         # Scoring engine and recommendation tests
│       ├── test_checklist.py       # Checklist state machine tests
│       ├── test_quiz.py            # Phishing quiz simulation tests
│       └── test_isolation.py       # Multi-tenant user data isolation tests
│
├── frontend/
│   ├── index.html                  # Main SPA entrypoint with typography and scripts
│   ├── css/
│   │   └── style.css               # Cybersecurity design system (Glassmorphism & Accents)
│   └── js/
│       ├── app.js                  # Main React SPA Router and State Provider
│       ├── services/
│       │   ├── api.js              # REST client with JWT Bearer header interceptor
│       │   └── passwordChecker.js  # Zero-knowledge client-side password entropy engine
│       ├── components/
│       │   ├── Navbar.js           # Header navigation with quick score badge
│       │   ├── ScoreGauge.js       # Dynamic circular SVG score gauge
│       │   ├── CategoryBreakdown.js# Weighted category progress bars
│       │   └── RecommendationsList.js # Actionable recommendation cards
│       └── pages/
│           ├── LoginPage.js        # Login interface
│           ├── RegisterPage.js     # User registration with password strength preview
│           ├── DashboardPage.js    # Cybersecurity dashboard with metric cards & widgets
│           ├── AssessmentPage.js   # 21-question Cyber Hygiene assessment questionnaire
│           ├── AssessmentResultPage.js # Detailed score outcome report & chart
│           ├── PasswordPage.js     # Local password evaluator with entropy gauge
│           ├── QuizPage.js         # 10-scenario phishing quiz with instant feedback
│           ├── ChecklistPage.js    # Interactive 12-habit checklist with live sync
│           ├── RecommendationsPage.js # Prioritized remediation action plan
│           ├── HistoryPage.js      # Score improvement over time Chart.js line plot
│           └── ProfilePage.js      # User profile, statistics, and settings
│
├── requirements.txt                # Python package dependencies
├── .env.example                    # Environment variable template
└── README.md                       # Complete documentation & project guide
```

---

## Security & Architectural Highlights

1. **Zero Plaintext Passwords**: Passwords are securely hashed with PBKDF2:SHA256 before database insertion and never stored or returned in responses.
2. **True Zero-Knowledge Password Evaluation**: The password checker operates 100% in client-side memory using the Web Crypto API, without making any HTTP requests or logging credentials.
3. **Multi-Tenant Isolation**: Every database query is scoped to `current_user.id` through JWT tokens, preventing cross-user data leakage.
4. **Resilient Error Handling**: Backend exceptions are sanitized to prevent disclosing internal stack traces or database schema details to end users.
5. **No Harmful Functionality**: The application strictly serves an educational awareness purpose without executing malware, port scans, or network exploits.
