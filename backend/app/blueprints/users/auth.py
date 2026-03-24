import os
import json
from flask import Blueprint, request, jsonify
from flask_jwt_extended import (
    create_access_token,
    jwt_required,
    get_jwt,
    get_jwt_identity,
    set_access_cookies,
    unset_jwt_cookies,
)
from werkzeug.security import generate_password_hash, check_password_hash
from app.models import User
from app.extensions import db
from . import users
from datetime import timedelta


@users.route("/auth/register", methods=["POST"])
def register():
    """
    Register a new user.
    ---
    tags:
      - Auth
    parameters:
      - name: body
        in: body
        required: true
        schema:
          type: object
          properties:
            email:
              type: string
            username:
              type: string
            password:
              type: string
    responses:
      201:
        description: User registered successfully.
      400:
        description: User already exists.
    """
    email = request.json.get("email")
    username = request.json.get("username")
    password = request.json.get("password")

    if User.query.filter_by(email=email).first():
        return jsonify({"msg": "Email already in use"}), 400

    if User.query.filter_by(username=username).first():
        return jsonify({"msg": "Username already taken"}), 400

    hashed_password = generate_password_hash(password)
    new_user = User(email=email, username=username, password=hashed_password)
    db.session.add(new_user)
    db.session.commit()

    created_user = User.query.filter_by(email=email).first()

    additional_claims = {
        "user_id": created_user.id,
        "username": created_user.username,
    }
    access_token = create_access_token(
        identity=email, additional_claims=additional_claims
    )

    response = jsonify(
        {
            "msg": "User registered successfully",
            "username": created_user.username,
        }
    )
    set_access_cookies(response, access_token)
    return response, 201


@users.route("/auth/login", methods=["POST"])
def login():
    """
    Log in a user.
    ---
    tags:
      - Auth
    parameters:
      - name: body
        in: body
        required: true
        schema:
          type: object
          properties:
            email:
              type: string
            password:
              type: string
    responses:
      200:
        description: Login successful.
      401:
        description: Invalid credentials.
    """
    email = request.json.get("email")
    password = request.json.get("password")
    remember_me = request.json.get("remember_me", False)

    user = User.query.filter_by(email=email).first()

    if not user:
        return jsonify({"msg": "Invalid credentials"}), 401

    if not check_password_hash(user.password, password):
        return jsonify({"msg": "Invalid credentials"}), 401

    additional_claims = {
        "user_id": user.id,
        "username": user.username,
    }

    expires_delta = timedelta(days=30) if remember_me else timedelta(minutes=60)

    access_token = create_access_token(
        identity=email, additional_claims=additional_claims, expires_delta=expires_delta
    )

    response = jsonify(
        {
            "msg": "Login successful",
            "username": user.username,
        }
    )
    set_access_cookies(response, access_token)
    return response, 200


@users.route("/auth/refresh", methods=["POST"])
@jwt_required()
def refresh():
    """
    Refresh JWT token.
    ---
    tags:
      - Auth
    responses:
      200:
        description: Token refreshed successfully.
      401:
        description: Invalid token.
    """
    try:
        current_user_email = get_jwt_identity()
        user = User.query.filter_by(email=current_user_email).first()
        
        if not user:
            return jsonify({"msg": "User not found"}), 401

        additional_claims = {
            "user_id": user.id,
            "username": user.username,
        }
        
        new_token = create_access_token(
            identity=current_user_email, 
            additional_claims=additional_claims
        )
        
        response = jsonify({
            "msg": "Token refreshed successfully",
            "username": user.username
        })
        set_access_cookies(response, new_token)
        return response, 200
        
    except Exception as e:
        return jsonify({"msg": "Token refresh failed"}), 401


@users.route("/test/get_users", methods=["GET"])
def get_users():
    """
    Get all users from the database.
    ---
    tags:
      - Users
    responses:
      200:
        description: List of all users.
    """
    users = User.query.all()
    users_list = []
    for user in users:
        users_list.append(
            {
                "id": user.id,
                "email": user.email,
                "username": user.username,
            }
        )
    return jsonify(users_list), 200


@users.route("/auth/validate-token", methods=["GET"])
@jwt_required()
def validate_token():
    """
    Validate JWT token and return username and canvas roles, and optionally refresh the token.
    ---
    tags:
      - Auth
    responses:
      200:
        description: Token is valid with username.
      401:
        description: Token is invalid or expired.
    """
    try:
        tkn = get_jwt()
        print("tkn", tkn)
        current_user_email = get_jwt_identity()
        user = User.query.filter_by(email=current_user_email).first()

        if not user:
            return jsonify(valid=False, error="User not found"), 401

        return jsonify(
            valid=True,
            username=user.username,
        ), 200

    except Exception as e:
        return jsonify(valid=False, error=str(e)), 401


@users.route("/auth/logout", methods=["POST"])
@jwt_required()
def logout():
    response = jsonify({"msg": "Logout successful"})
    unset_jwt_cookies(response)
    return response, 200


@users.route("/auth/test_jwt_verify_token", methods=["GET"])
@jwt_required()
def test_jwt_verify_token():
    try:
        tkn = get_jwt()
        print("tkn", tkn)
        jwt_data = get_jwt()
        current_user = get_jwt_identity()

        return jsonify(
            {
                "status": "success",
                "message": "JWT verified successfully",
                "user": current_user,
                "token_data": jwt_data,
            }
        ), 200
    except Exception as e:
        return jsonify(
            {"status": "error", "message": f"JWT verification failed: {str(e)}"}
        ), 401


@users.route("/auth/user-info", methods=["GET"])
@jwt_required()
def get_user_info():
    """
    Get current user's information based on JWT token.
    ---
    tags:
      - Auth
    responses:
      200:
        description: User information retrieved successfully.
      401:
        description: Unauthorized access.
    """
    try:
        current_user_email = get_jwt_identity()
        user = User.query.filter_by(email=current_user_email).first()

        if not user:
            return jsonify({"error": "User not found"}), 404

        return jsonify(
            {"id": user.id, "email": user.email, "username": user.username}
        ), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500