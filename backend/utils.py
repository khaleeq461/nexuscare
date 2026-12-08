# backend/utils.py
from passlib.hash import bcrypt

def hash_password(plain):
    return bcrypt.hash(plain)

def verify_password(plain, hashed):
    return bcrypt.verify(plain, hashed)
