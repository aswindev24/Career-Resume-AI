# 🚀 Career AI Platform

> **An AI-Powered Career Development Platform** - Your Personal Career Coach, Resume Optimizer, and Interview Preparation Assistant

A comprehensive **Full-Stack MERN Application** that leverages advanced AI to revolutionize career development. From intelligent resume parsing and ATS optimization to personalized learning paths and realistic interview practice - all in one platform.

[![MIT License](https://img.shields.io/badge/License-MIT-green.svg)](https://choosealicense.com/licenses/mit/)
[![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-43853D?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Groq](https://img.shields.io/badge/Groq-AI-orange)](https://groq.com/)

---

## 📋 Table of Contents
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#-system-architecture)
- [Installation](#-installation)
- [Configuration](#-configuration)
- [Usage](#-usage)
- [API Documentation](#-api-documentation)
- [Project Structure](#-project-structure)
- [Screenshots](#-screenshots)
- [Troubleshooting](#-troubleshooting)
- [Contributing](#-contributing)
- [License](#-license)

---

## ✨ Features

### 🎯 **Resume Optimizer**
- **PDF Upload & Parsing**: Upload your resume in PDF format
- **AI-Powered Extraction**: Automatically extracts personal info, skills, experience, education, projects, and certifications using **Groq's LLama 3.1 8B Instant** model
- **ATS Score Calculation**: Get a detailed ATS (Applicant Tracking System) score (0-100) comparing your resume against job descriptions
- **Smart Feedback**: Receive actionable suggestions to improve your resume's ATS compatibility
- **Re-analysis**: Analyze the same resume against different job descriptions without re-uploading
- **AI Optimization**: Generate optimized versions of your resume tailored to specific job postings

### 📝 **Build Resume**
- **Step-by-Step Builder**: Create professional resumes from scratch with guided multi-step forms
- **5 Premium Templates**: 
  - Clean Corporate (Traditional ATS-friendly)
  - Modern Tech (Dark header with high contrast)
  - Minimalist Serif (Elegant typography)
  - Creative Split (Two-column design)
  - Executive Bold (Premium professional layout)
- **Real-Time Preview**: See your resume update live as you type
- **PDF Download**: Export your resume as a high-quality PDF
- **Save to History**: Store resumes in your database for future reference
- **Validation**: Built-in form validation ensures complete and accurate information

### 📚 **Skill Up with Courses**
- **Resume Analysis**: AI analyzes your resume to identify skill gaps and career trajectory
- **Gap Detection**: Identifies timeline gaps and career inconsistencies
- **Skills Assessment**: Evaluates your technical skills against industry standards
- **Career Path Recommendations**: Suggests future roles based on your background
- **Personalized Courses**: Recommends specific courses from platforms like Udemy, Coursera, Educative
- **Learning Roadmap**: Get a structured path to achieve your career goals

### 🎤 **Mock Interview**
- **AI Interviewer**: Practice with an intelligent AI that conducts realistic technical interviews
- **Job-Specific Questions**: Questions tailored to your target job description
- **Comprehensive Coverage**: 
  - Technical questions (based on JD)
  - Aptitude and logical reasoning
  - Situational and behavioral questions
- **Real-Time Feedback**: Immediate evaluation of your answers
- **Persistent Sessions**: Interview history saved in database
- **Progressive Difficulty**: AI adapts question difficulty based on your responses

### 🎙️ **Speech Test (Voice Interview)**
- **Voice-to-Text**: Practice interviews using speech recognition
- **Performance Scoring**: Get scored on communication, technical knowledge, and grammar
- **Detailed Reports**: Receive comprehensive feedback reports after each session
- **Multiple Rounds**: Simulate complete interview processes

### 📊 **User Dashboard**
- **Modern UI**: Sleek, dark-themed interface with smooth animations
- **Resume History**: View and manage all your uploaded/created resumes
- **Profile Management**: Update your account information
- **Easy Navigation**: Intuitive sidebar for quick access to all features

---

## 🛠️ Tech Stack

### **Frontend**
| Technology | Purpose | Version |
|------------|---------|---------|
| **React** | UI Framework | 18.x |
| **Vite** | Build Tool & Dev Server | 5.x |
| **React Router** | Client-side Routing | 6.x |
| **Axios** | HTTP Client | 1.x |
| **Tailwind CSS** | Utility-first Styling | 3.x |
| **Lucide React** | Modern Icon Library | Latest |
| **html2pdf.js** | PDF Generation | Latest |
| **Framer Motion** | Animations (optional) | 11.x |

### **Backend**
| Technology | Purpose | Version |
|------------|---------|---------|
| **Node.js** | JavaScript Runtime | 18+ |
| **Express.js** | Web Framework | 4.x |
| **MongoDB** | NoSQL Database | 6.x |
| **Mongoose** | MongoDB ODM | 8.x |
| **Groq SDK** | AI Model Integration | Latest |
| **Multer** | File Upload Handling | 1.x |
| **pdf-parse** | PDF Text Extraction | 1.x |
| **jsonwebtoken** | JWT Authentication | 9.x |
| **bcryptjs** | Password Hashing | 2.x |

### **AI & APIs**
- **Groq API**: LLama 3.1 8B Instant model for ultra-fast AI inference
- **Speech Recognition API**: Browser-native speech-to-text
- **Context API**: React state management

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                          │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐            │
│  │   React    │  │   Vite     │  │  Tailwind  │            │
│  │   Router   │  │   Dev      │  │    CSS     │            │
│  └────────────┘  └────────────┘  └────────────┘            │
└────────────────────────┬────────────────────────────────────┘
                         │ HTTP Requests (Axios)
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                      API GATEWAY LAYER                       │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐            │
│  │Express.js  │  │    JWT     │  │   Multer   │            │
│  │  Routes    │  │   Auth     │  │  Upload    │            │
│  └────────────┘  └────────────┘  └────────────┘            │
└────────────────────────┬────────────────────────────────────┘
                         │
         ┌───────────────┼───────────────┐
         ▼               ▼               ▼
┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│   pdf-parse  │ │   Groq AI    │ │   MongoDB    │
│  Text Extract│ │  LLama 3.1   │ │   Database   │
└──────────────┘ └──────────────┘ └──────────────┘
```

---

## 📦 Installation

### **Prerequisites**
- **Node.js**: v18.0.0 or higher ([Download](https://nodejs.org/))
- **MongoDB**: v6.0 or higher ([Download](https://www.mongodb.com/try/download/community))
- **npm** or **yarn**: Package manager
- **Groq API Key**: Get free key from [Groq Console](https://console.groq.com/)

### **Step 1: Clone the Repository**
```bash
git clone https://github.com/yourusername/career-ai-platform.git
cd career-ai-platform
```

### **Step 2: Backend Setup**

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create uploads folder (for resume PDFs)
mkdir uploads

# Start MongoDB (if not running)
# Windows:
net start MongoDB
# macOS/Linux:
sudo systemctl start mongod

# Start backend server
npm run dev
```

**Backend runs on:** `http://localhost:5000`

### **Step 3: Frontend Setup**

```bash
# Navigate to frontend directory (from project root)
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

**Frontend runs on:** `http://localhost:5173`

---

## ⚙️ Configuration

### **Backend Environment Variables**

Create a `.env` file in the `backend/` directory:

```bash
# Server Configuration
PORT=5000
NODE_ENV=development

# Database
MONGO_URI=mongodb://localhost:27017/career-ai-db

# Authentication
JWT_SECRET=your_super_secret_jwt_key_here_change_in_production
JWT_EXPIRE=30d

# AI Service
GROQ_API_KEY=gsk_your_groq_api_key_here

# File Upload
MAX_FILE_SIZE=5242880  # 5MB in bytes
UPLOAD_PATH=./uploads
```

### **Frontend Configuration**

Create a `.env` file in the `frontend/` directory (optional):

```bash
VITE_API_URL=http://localhost:5000/api
```

If not set, the app defaults to `/api` (relative path).

---

## 🎯 Usage

### **1. Create an Account**
- Navigate to `http://localhost:5173`
- Click "Register" and create a new account
- Login with your credentials

### **2. Upload & Analyze Resume**
- Click **"Resume Optimizer"** from the sidebar
- Click "Upload Resume" tab
- Upload your PDF resume
- Paste the job description you're targeting
- Click "Analyze Resume"
- View your ATS score and detailed feedback

### **3. Build a New Resume**
- Click **"Build Resume"** from the sidebar
- Follow the step-by-step form:
  - **Step 1**: Personal Information & Summary
  - **Step 2**: Education
  - **Step 3**: Work Experience
  - **Step 4**: Skills & Projects
  - **Step 5**: Choose template & preview
- Download as PDF or save to your history

### **4. Get Course Recommendations**
- Click **"Skill Up with Courses"**
- Select a resume from your history
- Click "Generate Analysis"
- Review:
  - Gap analysis
  - Skills feedback
  - Career path suggestions
  - Recommended courses

### **5. Practice Mock Interviews**
- Click **"Mock Interview"**
- Paste the job description for your target role
- Click "Start Interview"
- Answer questions one by one
- Receive immediate feedback after each response

### **6. Voice Interview Practice**
- Click **"Speech Test"**
- Enter job position
- Click "Start"
- Use voice input to answer questions
- Get comprehensive performance report at the end

---

## 📡 API Documentation

### **Base URL**
```
http://localhost:5000/api
```

### **Authentication Endpoints**

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/auth/register` | Register new user | ❌ |
| POST | `/auth/login` | Login user | ❌ |

**Register/Login Request:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securePassword123"
}
```

**Response:**
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "name": "John Doe",
  "email": "john@example.com",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### **Resume Endpoints**

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/resume/upload` | Upload & analyze PDF resume | ✅ |
| POST | `/resume/manual` | Create resume manually | ✅ |
| POST | `/resume/analyze` | Re-analyze existing resume | ✅ |
| POST | `/resume/optimize` | Get AI-optimized version | ✅ |
| GET | `/resume` | Get all user resumes | ✅ |
| GET | `/resume/:id` | Get specific resume | ✅ |
| DELETE | `/resume/:id` | Delete resume | ✅ |

**Upload Resume:**
```javascript
// Form Data
const formData = new FormData();
formData.append('resume', pdfFile);
formData.append('jobDescription', 'Looking for React developer with...');

// Headers
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

### **Career Endpoints**

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/career/recommendations` | Get course recommendations | ✅ |

**Request:**
```json
{
  "resumeId": "507f1f77bcf86cd799439011"
}
```

### **Interview Endpoints**

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/interview/chat` | Start/continue mock interview | ✅ |
| GET | `/interview/:id` | Get interview history | ✅ |

**Start Interview:**
```json
{
  "jobDescription": "Senior React Developer position..."
}
```

**Continue Interview:**
```json
{
  "interviewId": "507f1f77bcf86cd799439011",
  "message": "I have 5 years of experience with React..."
}
```

### **Speech Test Endpoints**

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/speech/start` | Start speech test session | ✅ |
| POST | `/speech/process` | Process answer | ✅ |
| POST | `/speech/report` | Generate final report | ✅ |

---

## 📁 Project Structure

```
career-ai-platform/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js              # MongoDB connection
│   │   │   └── grokClient.js      # Groq API configuration
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── resumeController.js
│   │   │   ├── careerController.js
│   │   │   ├── interviewController.js
│   │   │   └── SpeechTestController.js
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js   # JWT verification
│   │   │   └── uploadMiddleware.js # Multer config
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Resume.js
│   │   │   ├── Interview.js
│   │   │   └── SpeechTest.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── resumeRoutes.js
│   │   │   ├── careerRoutes.js
│   │   │   └── interviewRoutes.js
│   │   ├── services/
│   │   │   ├── pdfService.js      # PDF text extraction
│   │   │   ├── aiService.js       # Resume parsing AI
│   │   │   ├── atsService.js      # ATS scoring
│   │   │   └── optimizeService.js # Resume optimization
│   │   ├── app.js
│   │   └── server.js
│   ├── uploads/                    # Uploaded resume PDFs
│   ├── .env
│   ├── package.json
│   └── README.md
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   ├── axiosClient.js     # Axios configuration
│   │   │   ├── resumeApi.js
│   │   │   ├── careerApi.js
│   │   │   └── interviewApi.js
│   │   ├── components/
│   │   │   ├── Loader/
│   │   │   ├── CourseCard/
│   │   │   └── InterviewChat/
│   │   ├── context/
│   │   │   └── AuthContext.jsx    # Authentication state
│   │   ├── pages/
│   │   │   ├── auth/
│   │   │   │   ├── Login.jsx
│   │   │   │   └── Register.jsx
│   │   │   └── dashboard/
│   │   │       ├── UserDashboard.jsx
│   │   │       ├── UploadResume.jsx
│   │   │       ├── ResumeATS.jsx
│   │   │       ├── BuildResume.jsx
│   │   │       ├── CourseRecommendations.jsx
│   │   │       ├── MockInterview.jsx
│   │   │       ├── SpeechTest.jsx
│   │   │       ├── ResumeHistory.jsx
│   │   │       └── UserProfile.jsx
│   │   ├── assets/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── public/
│   ├── .env
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
│
├── Build_Resume_Documentation.txt
├── Mock_Interview_Documentation.txt
├── Skill_Up_With_Courses_Documentation.txt
├── ResumeParse.txt
├── SPEECH_TEST_SYSTEM_OVERVIEW.txt
├── Resume_Optimizer_Documentation.txt
├── README.md
└── LICENSE
```

---

## 📸 Screenshots

> **Note:** Add screenshots of your application here

```markdown
### Dashboard
![Dashboard](screenshots/dashboard.png)

### Resume Analysis
![Resume Analysis](screenshots/resume-analysis.png)

### Build Resume
![Build Resume](screenshots/build-resume.png)

### Mock Interview
![Mock Interview](screenshots/mock-interview.png)
```

---

## 🔧 Troubleshooting

### **Common Issues**

#### **1. Backend won't start**
```bash
# Error: MongoDB connection failed
Solution: Ensure MongoDB is running
Windows: net start MongoDB
macOS/Linux: sudo systemctl start mongod

# Error: Port 5000 already in use
Solution: Change PORT in .env or kill the process
Windows: netstat -ano | findstr :5000
macOS/Linux: lsof -ti:5000 | xargs kill
```

#### **2. Frontend can't connect to backend**
```bash
# Check if backend is running on http://localhost:5000
# Verify VITE_API_URL in frontend/.env
# Check browser console for CORS errors
```

#### **3. Resume upload fails**
```bash
# Ensure 'uploads' folder exists in backend
mkdir backend/uploads

# Check file size (max 5MB by default)
# Verify file is PDF format
```

#### **4. Groq API errors**
```bash
# Verify GROQ_API_KEY in backend/.env
# Check API quota at https://console.groq.com
# Ensure internet connection is stable
```

#### **5. JWT Authentication errors**
```bash
# Clear browser localStorage
localStorage.clear()

# Generate new JWT_SECRET in .env
# Re-login to get new token
```

### **Debug Mode**

Enable detailed logging:
```javascript
// backend/src/app.js
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});
```

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/AmazingFeature
   ```
3. **Commit your changes**
   ```bash
   git commit -m 'Add some AmazingFeature'
   ```
4. **Push to the branch**
   ```bash
   git push origin feature/AmazingFeature
   ```
5. **Open a Pull Request**

### **Code Style Guidelines**
- Follow existing code formatting
- Add comments for complex logic
- Update documentation for new features
- Test thoroughly before submitting PR

---

## 📝 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- **Groq** for providing ultra-fast AI inference
- **MongoDB** for the robust database solution
- **React & Vite** for the modern frontend ecosystem
- **Tailwind CSS** for the utility-first styling approach
- **pdf-parse** for reliable PDF text extraction

---

## 📞 Contact & Support

- **GitHub**: [@yourusername](https://github.com/yourusername)
- **Email**: your.email@example.com
- **Issues**: [Report a bug](https://github.com/yourusername/career-ai-platform/issues)

---

## 🗺️ Roadmap

- [ ] Add support for DOCX/DOC resume uploads
- [ ] Implement resume version comparison
- [ ] Add LinkedIn profile import
- [ ] Create mobile app (React Native)
- [ ] Add collaborative resume editing
- [ ] Implement recruiter dashboard
- [ ] Add resume templates marketplace
- [ ] Integration with job boards (Indeed, LinkedIn)
- [ ] Email notifications for ATS score improvements
- [ ] Advanced analytics dashboard

---

<div align="center">

**Made with ❤️ using MERN Stack & AI**

⭐ Star this repo if you find it helpful!

</div>

