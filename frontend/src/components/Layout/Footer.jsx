import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-white border-t border-gray-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-lg font-semibold text-text-primary mb-4">LinkShort</h3>
            <p className="text-text-secondary text-sm">
              The easiest way to shorten your links and track analytics.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-text-primary mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/" className="text-text-secondary hover:text-primary text-sm">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="text-text-secondary hover:text-primary text-sm">
                  Dashboard
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-text-primary mb-4">Account</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/login" className="text-text-secondary hover:text-primary text-sm">
                  Login
                </Link>
              </li>
              <li>
                <Link to="/register" className="text-text-secondary hover:text-primary text-sm">
                  Sign Up
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-gray-200 text-center text-text-secondary text-sm">
          <p>&copy; {new Date().getFullYear()} LinkShort. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

