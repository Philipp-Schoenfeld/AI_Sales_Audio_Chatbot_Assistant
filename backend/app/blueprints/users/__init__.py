from flask import Blueprint

print("Initializing users blueprint")
users = Blueprint("users", __name__)
blueprint_prefix = "users"

# Import only the modules that don't cause circular imports
print("Importing auth, profile, settings modules")
from . import auth, profile, settings


print("Users blueprint initialization complete")
