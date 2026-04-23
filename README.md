# 🎓 Student Grievance Management System

A full-stack **MERN Stack** web application developed to help students submit, manage, and track grievances related to academics, hostel, transport, and other campus issues.

## 🚀 Live Demo

* **Frontend:** Add your Render frontend link here
* **Backend:** Add your Render backend link here

---

## 📌 Features

### 🔐 Authentication

* Student Registration
* Secure Login
* Password Hashing using **bcryptjs**
* JWT Token Based Authentication
* Protected Dashboard Routes

### 📋 Grievance Management

* Submit New Grievance
* View All Submitted Grievances
* Search Grievances by Title
* Update Grievance Status
* Delete Grievance
* Logout Functionality

### 🎨 User Interface

* Responsive Modern UI
* Clean Dashboard Layout
* Easy Navigation

---

## 🛠️ Tech Stack

### Frontend

* React.js
* Axios
* CSS
* Vite

### Backend

* Node.js
* Express.js

### Database

* MongoDB Atlas
* Mongoose

### Security

* bcryptjs
* JSON Web Token (JWT)

### Deployment

* GitHub
* Render

---

## 📂 Project Structure

```bash
grievance-system/
│── backend/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── server.js
│   └── .env
│
│── frontend/
│   ├── src/
│   ├── App.jsx
│   └── App.css
│
└── README.md
```

---

## ⚙️ Installation & Setup

### 1️⃣ Clone Repository

```bash
git clone https://github.com/your-username/grievance-system.git
cd grievance-system
```

---

### 2️⃣ Backend Setup

```bash
cd backend
npm install
npm start
```

Create `.env`

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

---

### 3️⃣ Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

---

## 🔗 API Endpoints

### Auth APIs

```bash
POST /api/register
POST /api/login
```

### Grievance APIs

```bash
POST   /api/grievances
GET    /api/grievances
GET    /api/grievances/:id
PUT    /api/grievances/:id
DELETE /api/grievances/:id
GET    /api/grievances/search/:title
```

---

## 🔒 Security Features

* Passwords stored in hashed format
* JWT based secure authentication
* Protected routes for logged-in users only
* Environment variables for sensitive data

---

## 📸 Screenshots

Add screenshots here:

* Login Page
* Dashboard
* Submit Grievance Form
* MongoDB Data
* Postman API Testing
* Render Deployment

---

## 🎯 Future Enhancements

* Admin Panel
* Email Notifications
* File Upload Support
* Complaint Priority Levels
* Charts & Analytics

---

## 👨‍💻 Author

Developed by **Ayush**

---

## ⭐ If you like this project, give it a star!
