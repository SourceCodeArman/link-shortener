import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { createAnonymousLink } from '../api/links';
import { initializeSession } from '../utils/session';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import { validateURL } from '../utils/validation';
import { copyToClipboard } from '../utils/clipboard';
import Navbar from '../components/Layout/Navbar';
import Footer from '../components/Layout/Footer';

const Home = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [shortLink, setShortLink] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // Initialize session token
    initializeSession();
    
    // Redirect to dashboard if authenticated
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setShortLink(null);

    const validation = validateURL(url);
    if (!validation.isValid) {
      setError(validation.error);
      return;
    }

    setLoading(true);
    try {
      const response = await createAnonymousLink(url);
      setShortLink(response.data);
      setUrl('');
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.original_url?.[0] || 'Failed to create short link');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (shortLink?.short_url) {
      const result = await copyToClipboard(shortLink.short_url);
      if (result.success) {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-grow">
        {/* Hero Section */}
        <section className="bg-white py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h1 className="text-4xl md:text-5xl font-bold text-text-primary mb-4">
                Shorten Your Links Instantly
              </h1>
              <p className="text-xl text-text-secondary mb-8">
                Create short, memorable links and track their performance
              </p>

              {/* Link Shortening Form */}
              <div className="max-w-2xl mx-auto">
                <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1">
                    <input
                      type="url"
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      placeholder="Paste your long URL here"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                      disabled={loading}
                    />
                  </div>
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    loading={loading}
                    disabled={loading}
                    className="sm:w-auto"
                  >
                    Shorten
                  </Button>
                </form>

                {error && (
                  <div className="mt-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                    {error}
                  </div>
                )}

                {shortLink && (
                  <div className="mt-6 bg-green-50 border border-green-200 rounded-lg p-6">
                    <p className="text-green-800 font-semibold mb-2">Your short link is ready!</p>
                    <div className="flex items-center justify-between bg-white rounded-lg p-4">
                      <a
                        href={shortLink.short_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline font-mono"
                      >
                        {shortLink.short_url}
                      </a>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleCopy}
                      >
                        {copied ? 'Copied!' : 'Copy'}
                      </Button>
                    </div>
                    <p className="text-green-700 text-sm mt-4">
                      <Link to="/register" className="underline font-semibold">
                        Sign up
                      </Link>
                      {' '}to manage your links and view analytics
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="bg-background py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-bold text-center text-text-primary mb-12">
              Why Choose LinkShort?
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="bg-white rounded-lg p-6 shadow-sm">
                <div className="text-primary text-4xl mb-4">🚀</div>
                <h3 className="text-xl font-semibold text-text-primary mb-2">Lightning Fast</h3>
                <p className="text-text-secondary">
                  Create short links in seconds. No sign-up required to get started.
                </p>
              </div>
              <div className="bg-white rounded-lg p-6 shadow-sm">
                <div className="text-primary text-4xl mb-4">📊</div>
                <h3 className="text-xl font-semibold text-text-primary mb-2">Analytics</h3>
                <p className="text-text-secondary">
                  Track clicks, views, and insights for all your shortened links.
                </p>
              </div>
              <div className="bg-white rounded-lg p-6 shadow-sm">
                <div className="text-primary text-4xl mb-4">🔒</div>
                <h3 className="text-xl font-semibold text-text-primary mb-2">Secure</h3>
                <p className="text-text-secondary">
                  Manage and control your links. Enable or disable them anytime.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="bg-primary text-white py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl font-bold mb-4">Ready to get started?</h2>
            <p className="text-xl mb-8 opacity-90">
              Sign up for free to manage your links and access analytics
            </p>
            <Link to="/register">
              <Button variant="outline" size="lg" className="bg-white text-primary hover:bg-gray-100">
                Get Started
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Home;

