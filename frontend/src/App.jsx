import { useEffect } from "react";
import { Route, BrowserRouter as Router, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { initializeSession } from "./utils/session";

import ProtectedRoute from "./components/common/ProtectedRoute";
import Dashboard from "./pages/Dashboard.jsx";
import Home from "./pages/Home";
import LinkDetails from "./pages/LinkDetails";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import RedirectHandler from "./pages/RedirectHandler";
import Register from "./pages/Register";

import "./App.css";

function App() {
  useEffect(() => {
    // Initialize session token on app load
    initializeSession();
  }, []);

  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/links/:id"
            element={
              <ProtectedRoute>
                <LinkDetails />
              </ProtectedRoute>
            }
          />
          <Route path="/:shortCode" element={<RedirectHandler />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
