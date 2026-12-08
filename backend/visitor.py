from flask import Blueprint, request, jsonify, session, make_response
import csv
import io
# Make sure User is imported at the top of the file!
from models import Visitor, AuditLog, User 
from db import db
from datetime import datetime

# The prefix is set here, so we don't repeat it in the routes below
visitor_bp = Blueprint('visitor', __name__, url_prefix='/api/visitors')

def require_login():
    return 'user_id' in session

def current_user_id():
    return session.get('user_id')



@visitor_bp.route('/', methods=['GET'])
def list_visitors():
    q = Visitor.query
    
    # 1. SECURITY LOGIC: Residents only see their own guests
    current_role = session.get('role')
    current_user_id = session.get('user_id')
    
    if current_role == 'resident':
        q = q.filter_by(host_resident_id=current_user_id)
    
    # Sort by check_in descending (newest first)
    items = q.order_by(Visitor.check_in.desc()).all()
    
    out = []
    for v in items:
        # Fetch the host's name based on the ID
        host = User.query.get(v.host_resident_id)
        host_name = host.username if host else "Unknown"

        out.append({
            'id': v.id, 
            'name': v.name, 
            'phone': v.phone, 
            'host_resident_id': v.host_resident_id,
            'host_name': host_name, # <--- SENDING HOST NAME NOW
            'check_in': v.check_in.isoformat(), 
            'check_out': v.check_out.isoformat() if v.check_out else None,
            'purpose': v.purpose, 
            'status': v.status
        })
    return jsonify(out)

@visitor_bp.route('/', methods=['POST'])
def create_visitor():
    if not require_login():
        return jsonify({'error':'unauthorized'}), 401
    
    data = request.json
    
    # FIX: Date parsing logic
    check_in_date = datetime.utcnow()
    if data.get('check_in'):
        try:
            check_in_date = datetime.fromisoformat(data.get('check_in').replace('Z', '+00:00'))
        except ValueError:
            pass # Fallback to utcnow if parsing fails

    v = Visitor(
        name=data.get('name'),
        phone=data.get('phone'),
        host_resident_id=data.get('host_resident_id'),
        check_in=check_in_date,
        purpose=data.get('purpose'),
        status='checked_in' # Ensure status matches what frontend expects
    )
    
    db.session.add(v)
    db.session.commit()
    
    # Audit Log
    a = AuditLog(user_id=current_user_id(), action='create', table_name='visitors', row_id=v.id, details=str(data))
    db.session.add(a)
    db.session.commit()
    
    return jsonify({'message':'created', 'id':v.id}), 201

# --- CHECKOUT ROUTE ---
# Notice we removed '/api/visitors' from the start because the Blueprint adds it automatically
@visitor_bp.route('/<int:id>/checkout', methods=['PUT'])
def checkout_visitor(id):
    visitor = Visitor.query.get_or_404(id)
    
    visitor.check_out = datetime.utcnow()
    visitor.status = 'departed'
    
    db.session.commit()
    return jsonify({'message': 'Visitor checked out successfully'})


# --- EXPORT TO CSV ROUTE ---
@visitor_bp.route('/export', methods=['GET'])
def export_visitors():
    # 1. Fetch all data
    visitors = Visitor.query.order_by(Visitor.check_in.desc()).all()

    # 2. Create a CSV in memory (RAM)
    si = io.StringIO()
    cw = csv.writer(si)
    
    # Write the Header row
    cw.writerow(['ID', 'Name', 'Phone', 'Purpose', 'Status', 'Check In', 'Check Out'])
    
    # Write the Data rows
    for v in visitors:
        cw.writerow([
            v.id,
            v.name,
            v.phone,
            v.purpose,
            v.status,
            v.check_in.strftime('%Y-%m-%d %H:%M:%S'), # Nice readable format
            v.check_out.strftime('%Y-%m-%d %H:%M:%S') if v.check_out else 'N/A'
        ])

    # 3. Create the response file
    output = make_response(si.getvalue())
    output.headers["Content-Disposition"] = "attachment; filename=visitors_report.csv"
    output.headers["Content-type"] = "text/csv"
    return output
# --- DELETE ROUTE ---
# Consolidated into one clean function
@visitor_bp.route('/<int:id>', methods=['DELETE'])
def delete_visitor(id):
    # Optional: Add permission check here if you want only admins to delete
    # if session.get('role') != 'admin':
    #     return jsonify({'error': 'Admins only'}), 403

    visitor = Visitor.query.get_or_404(id)
    db.session.delete(visitor)
    db.session.commit()
    return jsonify({'message': 'Visitor deleted successfully'})