# backend/app.py
import os
from flask import Flask, jsonify
from dotenv import load_dotenv
from flask_cors import CORS
from db import db
from models import *
from auth import auth_bp
from visitor import visitor_bp
from flask_session import Session

load_dotenv()

def create_app():
    app = Flask(__name__)
    app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URI')  # e.g. mysql+mysqlconnector://user:pass@localhost/nexuscare
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'devkey')
    # Session config (server-side sessions)
    app.config['SESSION_TYPE'] = 'filesystem'
    app.config['SESSION_PERMANENT'] = False
    Session(app)

    CORS(app, supports_credentials=True, origins=["http://localhost:3000"])
    db.init_app(app)

    with app.app_context():
        db.create_all()

    app.register_blueprint(auth_bp, url_prefix='/auth')
    app.register_blueprint(visitor_bp)

    @app.errorhandler(404)
    def not_found(e):
        return jsonify({'error':'Not found'}), 404

    @app.errorhandler(500)
    def server_error(e):
        return jsonify({'error':'Server error'}), 500
    @app.route('/')
    def home():
        return "Backend is running and Database is connected!"
    return app

if __name__ == '__main__':
    app = create_app()
    app.run(debug=True, host='0.0.0.0', port=5000)
