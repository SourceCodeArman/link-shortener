# Link Shortener Project

A full-stack link shortener application with Django REST Framework backend and React.js frontend.

## Project Structure

```
link-shortener/
├── backend/          # Django backend API
├── frontend/         # React.js frontend
└── .gitignore       # Git ignore file
```

## Backend Setup (Django)

1. Navigate to the backend directory:
   ```bash
   cd link-shortener/backend
   ```

2. Create a virtual environment (recommended):
   ```bash
   python3 -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Run migrations:
   ```bash
   python manage.py migrate
   ```

5. Create a superuser (optional):
   ```bash
   python manage.py createsuperuser
   ```

6. Start the development server:
   ```bash
   python manage.py runserver
   ```

The backend will be available at `http://localhost:8000`

## Frontend Setup (React)

1. Navigate to the frontend directory:
   ```bash
   cd link-shortener/frontend
   ```

2. Install dependencies (if not already installed):
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

The frontend will be available at `http://localhost:3000`

## Features

- Django REST Framework for API endpoints
- CORS configured for React frontend communication
- React.js frontend ready for development
- SQLite database (default, can be changed in settings)

## Next Steps

1. Create Django apps for your link shortener functionality
2. Set up API endpoints for creating and managing shortened links
3. Connect React frontend to Django backend API
4. Implement link shortening logic and redirection

