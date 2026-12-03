import sys
import os
BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS
from backend.config import Config
from backend.database.db import db
from backend.routes import (
    auth_bp,
    dashboard_bp,
    assessment_bp,
    checklist_bp,
    quiz_bp,
    recommendations_bp,
    profile_bp
)

def create_app(config_class=Config):
    # Paths
    base_dir = os.path.abspath(os.path.dirname(__file__))
    project_dir = os.path.abspath(os.path.join(base_dir, '..'))
    frontend_dir = os.path.join(project_dir, 'frontend')

    app = Flask(__name__, static_folder=frontend_dir)
    app.config.from_object(config_class)

    # Initialize Database
    db_path = os.path.join(base_dir, 'database')
    os.makedirs(db_path, exist_ok=True)
    db.init_app(app)

    # CORS
    CORS(app, resources={r"/api/*": {"origins": "*"}})

    # Register Blueprints
    app.register_blueprint(auth_bp)
    app.register_blueprint(dashboard_bp)
    app.register_blueprint(assessment_bp)
    app.register_blueprint(checklist_bp)
    app.register_blueprint(quiz_bp)
    app.register_blueprint(recommendations_bp)
    app.register_blueprint(profile_bp)

    # Global Error Handlers (safe user-facing error messages)
    @app.errorhandler(400)
    def bad_request(e):
        return jsonify({'error': 'Bad request. Please verify your input parameters.'}), 400

    @app.errorhandler(404)
    def not_found(e):
        return jsonify({'error': 'The requested resource was not found.'}), 404

    @app.errorhandler(405)
    def method_not_allowed(e):
        return jsonify({'error': 'HTTP method not allowed for this endpoint.'}), 405

    @app.errorhandler(500)
    def internal_server_error(e):
        return jsonify({'error': 'An internal server error occurred. Please try again later.'}), 500

    # Serve Frontend SPA
    @app.route('/', defaults={'path': ''})
    @app.route('/<path:path>')
    def serve_frontend(path):
        if path.startswith('api/'):
            return jsonify({'error': 'API endpoint not found'}), 404

        file_path = os.path.join(frontend_dir, path)
        if path != "" and os.path.exists(file_path) and not os.path.isdir(file_path):
            return send_from_directory(frontend_dir, path)
        else:
            return send_from_directory(frontend_dir, 'index.html')

    with app.app_context():
        db.create_all()

    return app

if __name__ == '__main__':
    application = create_app()
    port = int(os.environ.get('PORT', 5000))
    print(f"==================================================")
    print(f" CyberGuard API & Web Application Starting...")
    print(f" Access URL: http://127.0.0.1:{port}")
    print(f"==================================================")
    application.run(host='0.0.0.0', port=port, debug=True)
