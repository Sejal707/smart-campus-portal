from flask import Flask, jsonify
from flask_cors import CORS
from flask_pymongo import PyMongo
from flask_jwt_extended import JWTManager

from config import Config
from models.schemas import api_response, ensure_default_admin, ensure_indexes
from routes.announcements import announcements_bp
from routes.attendance import attendance_bp
from routes.auth import auth_bp
from routes.marks import marks_bp
from routes.students import students_bp
from routes.subjects import subjects_bp


mongo = PyMongo()
jwt = JWTManager()


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    CORS(
        app,
        resources={r"/api/*": {"origins": app.config["CORS_ORIGINS"]}},
        supports_credentials=True,
        allow_headers=["Authorization", "Content-Type"],
        methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    )

    jwt.init_app(app)

    if app.config.get("MONGO_URI"):
        mongo.init_app(app)
        app.extensions["smartcampus_mongo"] = mongo
    else:
        app.extensions["smartcampus_mongo"] = None
        app.logger.warning("MONGO_URI is not configured. API routes requiring MongoDB will fail.")

    app.register_blueprint(auth_bp)
    app.register_blueprint(students_bp)
    app.register_blueprint(attendance_bp)
    app.register_blueprint(marks_bp)
    app.register_blueprint(subjects_bp)
    app.register_blueprint(announcements_bp)

    @app.route("/api/health", methods=["GET"])
    def health_check():
        return jsonify(
            {
                "success": True,
                "data": {"status": "ok"},
                "status": "ok",
                "message": "Smart Campus API running",
            }
        )

    @app.errorhandler(404)
    def not_found(_error):
        return api_response(False, None, "Resource not found.", 404)

    @app.errorhandler(500)
    def internal_error(_error):
        return api_response(False, None, "An unexpected server error occurred.", 500)

    with app.app_context():
        db = getattr(app.extensions.get("smartcampus_mongo"), "db", None)
        if db is not None:
            ensure_indexes(db)
            ensure_default_admin(db)

    return app


app = create_app()


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=app.config.get("FLASK_ENV") == "development")
