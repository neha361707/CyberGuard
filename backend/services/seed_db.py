import sys
import os
BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from backend.app import create_app
from backend.database.db import db
from backend.models.user import User
from backend.models.assessment import Assessment, AssessmentAnswer
from backend.models.checklist import ChecklistItem
from backend.models.quiz import QuizResult, QuizAnswer
from backend.services.seed_data import DEFAULT_CHECKLIST_ITEMS, ASSESSMENT_QUESTIONS, PHISHING_QUIZ_QUESTIONS
from backend.services.scoring_engine import calculate_assessment_scores

def seed_demo_data():
    app = create_app()
    with app.app_context():
        db.create_all()

        demo_email = "demo@cyberguard.local"
        existing = User.query.filter_by(email=demo_email).first()
        if existing:
            print(f"[Seed] Demo user already exists: {demo_email}")
            return

        # 1. Create Demo User
        demo_user = User(
            name="Alex Morgan",
            email=demo_email
        )
        demo_user.set_password("CyberGuard2026!")
        db.session.add(demo_user)
        db.session.flush()

        # 2. Seed Checklist with some items completed
        for idx, item in enumerate(DEFAULT_CHECKLIST_ITEMS):
            chk = ChecklistItem(
                user_id=demo_user.id,
                item_key=item['item_key'],
                title=item['title'],
                category=item['category'],
                description=item['description'],
                completed=(idx in [0, 1, 3, 5, 8]) # 5 completed out of 12
            )
            db.session.add(chk)

        # 3. Seed Past Assessment 1 (Initial attempt - Moderate score ~65%)
        answers_1 = {
            'pwd_unique': 'sometimes',
            'pwd_length': 'sometimes',
            'pwd_personal_info': 'yes',
            'pwd_manager': 'no',
            'acc_2fa': 'no',
            'acc_activity_alerts': 'sometimes',
            'acc_dormant_cleanup': 'no',
            'acc_no_sharing': 'yes',
            'dev_os_updates': 'sometimes',
            'dev_app_updates': 'sometimes',
            'dev_screen_lock': 'yes',
            'dev_backups': 'no',
            'dev_security_software': 'yes',
            'phish_verify_links': 'sometimes',
            'phish_sender_check': 'yes',
            'phish_attachments': 'yes',
            'phish_credential_requests': 'yes',
            'browse_domain_check': 'yes',
            'browse_untrusted_downloads': 'sometimes',
            'browse_public_wifi': 'sometimes',
            'browse_permission_prompts': 'yes'
        }
        res_1 = calculate_assessment_scores(answers_1)
        asmt_1 = Assessment(
            user_id=demo_user.id,
            password_score=res_1['password_score'],
            account_score=res_1['account_score'],
            device_score=res_1['device_score'],
            phishing_score=res_1['phishing_score'],
            browsing_score=res_1['browsing_score'],
            overall_score=res_1['overall_score'],
            status_level=res_1['status_level']
        )
        db.session.add(asmt_1)
        db.session.flush()

        for ans in res_1['processed_answers']:
            db.session.add(AssessmentAnswer(
                assessment_id=asmt_1.id,
                question_id=ans['question_id'],
                category=ans['category'],
                selected_choice=ans['selected_choice'],
                score_value=ans['score_value']
            ))

        # 4. Seed Current Assessment 2 (Improved score ~82%)
        answers_2 = {
            'pwd_unique': 'yes',
            'pwd_length': 'yes',
            'pwd_personal_info': 'yes',
            'pwd_manager': 'sometimes',
            'acc_2fa': 'yes',
            'acc_activity_alerts': 'yes',
            'acc_dormant_cleanup': 'sometimes',
            'acc_no_sharing': 'yes',
            'dev_os_updates': 'yes',
            'dev_app_updates': 'yes',
            'dev_screen_lock': 'yes',
            'dev_backups': 'sometimes',
            'dev_security_software': 'yes',
            'phish_verify_links': 'yes',
            'phish_sender_check': 'yes',
            'phish_attachments': 'yes',
            'phish_credential_requests': 'yes',
            'browse_domain_check': 'yes',
            'browse_untrusted_downloads': 'yes',
            'browse_public_wifi': 'sometimes',
            'browse_permission_prompts': 'yes'
        }
        res_2 = calculate_assessment_scores(answers_2)
        asmt_2 = Assessment(
            user_id=demo_user.id,
            password_score=res_2['password_score'],
            account_score=res_2['account_score'],
            device_score=res_2['device_score'],
            phishing_score=res_2['phishing_score'],
            browsing_score=res_2['browsing_score'],
            overall_score=res_2['overall_score'],
            status_level=res_2['status_level']
        )
        db.session.add(asmt_2)
        db.session.flush()

        for ans in res_2['processed_answers']:
            db.session.add(AssessmentAnswer(
                assessment_id=asmt_2.id,
                question_id=ans['question_id'],
                category=ans['category'],
                selected_choice=ans['selected_choice'],
                score_value=ans['score_value']
            ))

        # 5. Seed Phishing Quiz Result (Score 9/10)
        q_res = QuizResult(
            user_id=demo_user.id,
            score=9,
            total_questions=10,
            percentage=90.0
        )
        db.session.add(q_res)
        db.session.flush()

        for q in PHISHING_QUIZ_QUESTIONS:
            # 9 correct, 1 wrong (q_id 3)
            user_pick = q['correct_option'] if q['id'] != 3 else 0
            db.session.add(QuizAnswer(
                quiz_result_id=q_res.id,
                question_id=q['id'],
                selected_option=user_pick,
                is_correct=(user_pick == q['correct_option'])
            ))

        db.session.commit()
        print(f"[Seed] Successfully initialized demo user '{demo_email}' with password 'CyberGuard2026!'")

if __name__ == '__main__':
    seed_demo_data()
