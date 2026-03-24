# Canvas App

This repository contains the frontend and backend for a Canvas App

- `/frontend`: Angular application with the drawing canvas
- `/backend`: A Flask REST API for user authentication and saving user-based event-log information

## Setup Guide

### Backend Setup (Flask)

1. **Navigate to the backend directory:**

   ```sh
   cd backend
   ```

2. **Create a virtual environment:**

   ```sh
   python -m venv venv
   ```

3. **Activate the virtual environment:**
   - On Windows:
     ```sh
     .\venv\Scripts\activate
     ```
   - On Windows Git Bash:
     ```sh
     source venv/Scripts/activate
     ```
   - On macOS and Linux:
     ```sh
     source venv/bin/activate
     ```

4. **Install dependencies:**

   ```sh
   pip install -r requirements.txt
   ```

5. **Set up MySQL database:**

Ensure you have MySQL installed and running on your system.
Create a new schema named "user_base_db" - this can be done via the MySQL Schema Creation Script in the database folder in of the backend with the file name "Multiple User Canvas - Database"
The database tables then will be created automatically by SQLAlchemy, but you have to ensure the schema exists.

6. **Set environment variable:**

Set the DB_PASSWORD environment variable with your MySQL password:
Alternatively, you can modify the database connection parameters in the config.py file to match your MySQL setup.

Do the same with the Secret Key

You may have to restart your computer for Env Variables after instantiation to be found by the flask program

7. **Run the application:**

   ```sh
   flask run
   ```

8. **Access API documentation:** -- I broke this later in the project, and don't have time to fix it, so just ignore it

   Open your browser and navigate to [http://localhost:5000/swagger](http://localhost:5000/swagger)

### Frontend Setup (Angular)

1. **Navigate to the frontend directory:**

   ```sh
   cd frontend
   ```

2. **Install Node.js and npm:**
   - Download and install from [nodejs.org](https://nodejs.org/)

3. **Install Angular CLI globally (if not already installed):**

   ```sh
   npm install -g @angular/cli
   ```

4. **Install project dependencies:**

   ```sh
   npm install
   ```

5. **Serve the Angular application:**

   ```sh
   npm start
   ```

6. **Access the frontend application:**
   Open your browser and navigate to [http://localhost:4200](http://localhost:4200)

---

uv init
