from backend.routes.auth import auth_bp
from backend.routes.dashboard import dashboard_bp
from backend.routes.assessment import assessment_bp
from backend.routes.checklist import checklist_bp
from backend.routes.quiz import quiz_bp
from backend.routes.recommendations import recommendations_bp
from backend.routes.profile import profile_bp

__all__ = [
    'auth_bp',
    'dashboard_bp',
    'assessment_bp',
    'checklist_bp',
    'quiz_bp',
    'recommendations_bp',
    'profile_bp'
]
