Firebase To-Do List App

A simple and responsive To-Do List web app with Firebase Authentication & Firestore Database.
Users can sign up, log in, add tasks, set priorities, due dates, edit, and delete tasks.

🚀 Features

🔐 Authentication

User Sign Up & Login using Firebase Auth

Email & Password based authentication

✅ Task Management

Add, edit, and delete tasks

Set priority levels (Low, Medium, High)

Add due dates & descriptions

Mark tasks as completed

🎨 UI/UX

Responsive and modern design

Dashboard with user email & logout button

Mobile-friendly layout

📂 Project Structure
.
├── firebase-config.js   # Firebase configuration & initialization
├── index.html           # Dashboard (task list page)
├── index.css            # Styles for dashboard
├── index.js             # Logic for tasks (add, delete, fetch)
├── login.html           # Login page
├── login.css            # Styles for login
├── signup.html          # Signup page
├── style.css            # Styles for signup & shared components
├── script.js            # Extended auth & task logic (signup, realtime tasks, etc.)

🔧 Setup & Installation

Clone this repository

git clone https://github.com/yourusername/todo-firebase-app.git
cd todo-firebase-app


Add Firebase Config

Open firebase-config.js

Replace the config object with your Firebase project credentials:

var firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID",
  measurementId: "YOUR_MEASUREMENT_ID"
};
firebase.initializeApp(firebaseConfig);


Run the app

Open login.html in your browser to get started.

🖥️ Usage

Open signup.html → Create a new account.

Login via login.html.

Manage your tasks in index.html dashboard.

Add title, description, due date & priority.

Edit or delete tasks anytime.

Logout when done.

⚡ Tech Stack

Frontend: HTML, CSS, JavaScript

Backend (BaaS): Firebase Authentication & Firestore
