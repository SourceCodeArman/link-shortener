import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import RegisterForm from '../components/Auth/RegisterForm';
import Navbar from '../components/Layout/Navbar';
import Footer from '../components/Layout/Footer';

const Register = () => {
  const { register, isAuthenticated, error } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [registerError, setRegisterError] = useState('');

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  const handleRegister = async (username, email, password, password2) => {
    setLoading(true);
    setRegisterError('');
    try {
      const result = await register(username, email, password, password2);
      if (result && result.success) {
        navigate('/dashboard');
        if (result.links_transferred > 0) {
          // Show success message about links transferred
          // You could use a toast notification here
        }
      }
    } catch (err) {
      // Error is already set in the context by the register function
      setRegisterError(error || 'Registration failed. Please try again.');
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
              Create your account
            </h2>
            <p className="mt-2 text-center text-sm text-text-secondary">
              Or{' '}
              <Link to="/login" className="font-medium text-primary hover:text-primary-hover">
                sign in to your existing account
              </Link>
            </p>
          </div>
          <RegisterForm onSubmit={handleRegister} loading={loading} error={registerError || error} />
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Register;

