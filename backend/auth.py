# backend/auth.py
from flask import Blueprint, request, session, jsonify
from models import User
from db import db
from utils import hash_password, verify_password
from sqlalchemy.exc import IntegrityError

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.json
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')
    role = data.get('role', 'resident')
    if not username or not email or not password:
        return jsonify({'error':'missing fields'}), 400
    user = User(username=username, email=email, password_hash=hash_password(password), role=role)
    try:
        db.session.add(user)
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return jsonify({'error':'username or email already exists'}), 400
    session['user_id'] = user.id
    session['role'] = user.role
    return jsonify({'message':'registered','user':{'id':user.id,'username':user.username,'role':user.role}}), 201

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.json
    email = data.get('email')
    password = data.get('password')
    if not email or not password:
        return jsonify({'error':'missing fields'}), 400
    user = User.query.filter_by(email=email).first()
    if not user or not verify_password(password, user.password_hash):
        return jsonify({'error':'invalid credentials'}), 401
    session['user_id'] = user.id
    session['role'] = user.role
    return jsonify({'message':'logged in','user':{'id':user.id,'username':user.username,'role':user.role}})

@auth_bp.route('/logout', methods=['POST'])
def logout():
    session.clear()
    return jsonify({'message':'logged out'})
@auth_bp.route('/session', methods=['GET'])
def session_info():
    uid = session.get('user_id')
    role = session.get('role')
    if not uid:
        return jsonify({'user': None})
    user = User.query.get(uid)
    return jsonify({'user': {'id': user.id, 'username': user.username, 'role': user.role}})
