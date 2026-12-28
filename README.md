# AI Interviewer

AI Interviewer is an intelligent mock interview platform built for job seekers who want to practice real interview conversations, receive instant feedback, and improve their confidence before the real interview.

Created by [Nandini Mittal](https://github.com/nandinimittal2704/ai-interviewer). This version, part of the Acadence apps, is by [Ishita Singh](https://github.com/Ishita-coder27).

**Live: https://ai-interviewer-sigma-self.vercel.app**

Voca AI is one of four apps that share one login. Sign up on [Acadence](https://acadence2-0.vercel.app) and the others open already signed in.

| App | What it does | Live | Code |
|---|---|---|---|
| Acadence | Courses, study plans and flashcards made for you | [Open](https://acadence2-0.vercel.app) | [Code](https://github.com/Ishita-coder27/acadence2.0) |
| Codevanta | 75 interview problems and live coding with a friend | [Open](https://codevanta-five.vercel.app) | [Code](https://github.com/Ishita-coder27/Codevanta) |
| **Voca AI** | Practice interviews with scores and feedback | [Open](https://ai-interviewer-sigma-self.vercel.app) | this repo |
| Resume Lab | Build a resume and check it against a job | [Open](https://resumeanalyzergit-vlkyxcbk6tkehnc5yf5bcd.streamlit.app) | [Code](https://github.com/Ishita-coder27/Resume_analyzer) |

The servers are on a free plan, so the first visit can take a minute.

## Features

- AI-powered mock interviews for multiple roles such as frontend, backend, full stack, DSA, system design, and HR
- Practice by typing or speaking answers
- Instant AI-based feedback and scoring
- Questions based on your own resume and the job you want
- A strictness setting, from friendly to tough
- Speaking feedback: pace and filler words
- Retry weak answers until they are strong
- Reports of past interviews, with links to matching Acadence courses
- Dashboard with a readiness score and progress over time
- Opens from Acadence with the same account
- Secure authentication with protected routes
- Modern and responsive UI built with React and Vite

## Tech Stack

### Frontend
- React
- Vite
- React Router
- Axios

### Backend
- Node.js
- Express
- MongoDB
- JWT authentication
- Google Generative AI integration

## Project Structure

- backend/ - Express API, MongoDB connection, interview routes, auth routes, and AI services
- frontend/ - React + Vite user interface and pages

## Getting Started

### 1. Clone the repository

```bash
git clone <your-repository-url>
cd ai-interviewer
```

### 2. Install dependencies

#### Frontend

```bash
cd frontend
npm install
```

#### Backend

```bash
cd backend
npm install
```

### 3. Set up environment variables

Create a `.env` file inside the backend folder with the following values:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
GEMINI_API_KEY=your_gemini_api_key
JWT_SECRET=your_secret_key
```

### 4. Run the app

#### Start the backend

```bash
cd backend
npm run dev
```

#### Start the frontend

```bash
cd frontend
npm run dev
```

The frontend will run on the Vite development server and the backend will run on the port defined in your environment file.

## API Health Check

You can verify the backend server is running by visiting:

```text
http://localhost:5000/api/health
```

## Usage

1. Open the frontend in your browser.
2. Sign up or log in.
3. Choose a role and interview settings.
4. Start answering questions and receive feedback from the AI interviewer.

## Notes

- Make sure MongoDB is available and reachable before starting the backend.
- The AI feedback feature depends on a valid Gemini API key.
- The live version is at https://ai-interviewer-sigma-self.vercel.app

## Author

Nandini Mittal
https://github.com/nandinimittal2704
