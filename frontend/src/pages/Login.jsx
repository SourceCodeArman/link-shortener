import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoginForm from '../components/Auth/LoginForm';
import Navbar from '../components/Layout/Navbar';
import Footer from '../components/Layout/Footer';

const Login = () => {
  const { login, isAuthenticated, error } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  const handleLogin = async (username, password) => {
    setLoading(true);
    setLoginError('');
    try {
      const result = await login(username, password);
      if (result && result.success) {
        navigate('/dashboard');
        if (result.links_transferred > 0) {
          // Show success message about links transferred
          // You could use a toast notification here
        }
      }
    } catch (err) {
      // Error is already set in the context by the login function
      setLoginError(error || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-grow flex items-center justify-center bg-background py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          <div>
            <h2 className="mt-6 text-center text-3xl font-extrabold text-text-primary">
              Sign in to your account
            </h2>
            <p className="mt-2 text-center text-sm text-text-secondary">
              Or{' '}
              <Link to="/register" className="font-medium text-primary hover:text-primary-hover">
                create a new account
              </Link>
            </p>
          </div>
          <LoginForm onSubmit={handleLogin} loading={loading} error={loginError || error} />
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Login;

