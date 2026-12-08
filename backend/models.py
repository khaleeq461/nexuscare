from db import db
from datetime import datetime

class User(db.Model):
    __tablename__ = 'users'
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    # CCP Req: Role-based access. Default is 'resident'.
    role = db.Column(db.String(20), default='resident', nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Visitor(db.Model):
    __tablename__ = 'visitors'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(255), nullable=False)
    phone = db.Column(db.String(50))
    # Link visitor to a host resident
    host_resident_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True)
    check_in = db.Column(db.DateTime, nullable=False)
    check_out = db.Column(db.DateTime, nullable=True)
    purpose = db.Column(db.String(500))
    # Updated to match our Frontend logic ('checked_in', 'departed')
    status = db.Column(db.String(20), default='checked_in') 
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

# CCP Req: Audit Logging 
class AuditLog(db.Model):
    __tablename__ = 'audit_logs'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True)
    action = db.Column(db.String(100), nullable=False) # e.g., "Created Visitor"
    table_name = db.Column(db.String(100), nullable=False) # e.g., "visitors"
    row_id = db.Column(db.Integer) # The ID of the item affected
    details = db.Column(db.Text) # JSON string or text description
    created_at = db.Column(db.DateTime, default=datetime.utcnow)