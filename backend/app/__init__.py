from flask import Flask
from .extensions import db, jwt
from .config import Config
from flask_cors import CORS


def create_app(config_class=Config):
    print("Creating Flask application")
    app = Flask(__name__)
    app.config.from_object(config_class)

    # Enable CORS for all routes
    CORS(app, supports_credentials=True, origins=["http://localhost:4200"])

    print("Initializing database and JWT")
    db.init_app(app)
    jwt.init_app(app)

    print("Importing blueprints")
    from .blueprints.users import users

    print(f"Registering blueprint: {users.name}")
    app.register_blueprint(users, url_prefix="/users")

    print("Creating database tables")
    with app.app_context():
        db.create_all()

    # def reset_all_passwords(app):
    #     with app.app_context():
    #         from .models import User
    #         from werkzeug.security import generate_password_hash
    #         from .extensions import db

    #         users = User.query.all()
    #         default_password = "123456"

    #         for user in users:
    #             user.password = generate_password_hash(default_password)

    #         db.session.commit()
    #         print(f"Reset passwords for {len(users)} users to default")

    # reset_all_passwords(app)

    print("Flask application created successfully")
    return app


if __name__ == "__main__":
    app = create_app()
    app.run(debug=True)
