# The COuiz Project

An interactive quiz and learning platform featuring a full-stack architecture with a robust backend API and a modern frontend interface.

## 📁 Project Structure

* **`couiz/`**: The frontend client application (built with React Native / Expo).
* **`couiz-backend/`**: The back-end server (built with Django, Django REST Framework, and PostgreSQL/SQLite).

## 🚀 Tech Stack

* **Frontend**: React Native, TypeScript, Expo
* **Backend**: Python, Django, Django REST Framework, CORS Headers
* **Database**: SQLite (Development) / PostgreSQL (Production)
* **Version Control**: Git & GitHub

## ⚙️ Getting Started Locally

### Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd couiz-backend

   Create and activate a virtual environment:

Bash
python -m venv venv
source venv/bin/activate  # On Windows use: venv\Scripts\activate
Install dependencies and run migrations:

Bash
pip install -r requirements.txt
python manage.py migrate
Start the development server:

Bash
python manage.py runserver
Frontend Setup
Navigate to the frontend directory:

Bash
cd ../couiz
Install dependencies:

Bash
npm install
Start the application:

Bash
npx expo start
👥
Authors
Kr1stik
