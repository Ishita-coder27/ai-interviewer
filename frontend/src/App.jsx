import { Routes, Route, Navigate } from "react-router-dom";
import { ACADENCE_URL } from "./interviewInfo.js";
import Home from "./pages/home.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Interview from "./pages/Interview.jsx";
import AcadenceSignIn from "./pages/AcadenceSignIn.jsx";
import PastInterview from "./pages/PastInterview.jsx";
import WeakAnswers from "./pages/WeakAnswers.jsx";


const isAuth = () => !!localStorage.getItem("token");

function PrivateRoute({ children }) {
  return isAuth() ? children : <Navigate to="/login" />;
}

export default function App() {
  return (
    <>
    <Routes>

      {/* Landing Page */}
      <Route path="/" element={<Home />} />

      {/* Auth Pages */}
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/sso" element={<AcadenceSignIn />} />

      {/* Protected Pages */}
      <Route
        path="/dashboard"
        element={
          <PrivateRoute>
            <Dashboard />
          </PrivateRoute>
        }
      />

      <Route
        path="/interview"
        element={
          <PrivateRoute>
            <Interview />
          </PrivateRoute>
        }
      />

      <Route
        path="/interview/:id"
        element={
          <PrivateRoute>
            <PastInterview />
          </PrivateRoute>
        }
      />

      <Route
        path="/practice"
        element={
          <PrivateRoute>
            <WeakAnswers />
          </PrivateRoute>
        }
      />
    </Routes>
    <suite-dock app="voca" acadence={ACADENCE_URL} />
    </>
  );
}