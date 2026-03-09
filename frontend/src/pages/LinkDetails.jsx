import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getLink, updateLink, deleteLink } from '../api/links';
import { getLinkAnalytics } from '../api/analytics';
import AnalyticsChart from '../components/Analytics/AnalyticsChart.jsx';
import ClickList from '../components/Analytics/ClickList.jsx';
import Navbar from '../components/Layout/Navbar';
import Footer from '../components/Layout/Footer';
import Button from '../components/common/Button';
import { formatDate } from '../utils/date';
import { copyToClipboard } from '../utils/clipboard';

const LinkDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [link, setLink] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchLinkDetails();
    fetchAnalytics();
  }, [id, isAuthenticated, navigate]);

  const fetchLinkDetails = async () => {
    try {
      setLoading(true);
      const response = await getLink(id);
      setLink(response.data);
    } catch (err) {
      setError('Failed to load link details');
    } finally {
      setLoading(false);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const response = await getLinkAnalytics(id);
      setAnalytics(response.data);
    } catch (err) {
      console.error('Failed to load analytics', err);
    }
  };

  const handleToggleActive = async () => {
    try {
      const response = await updateLink(link.id, {
        is_active: !link.is_active,
      });
      setLink(response.data);
    } catch (err) {
      setError('Failed to update link');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this link?')) {
      return;
    }
    try {
      await deleteLink(link.id);
      navigate('/dashboard');
    } catch (err) {
      setError('Failed to delete link');
    }
  };

  const handleCopy = async () => {
    const BASE_URL = import.meta.env.VITE_BASE_URL || 'http://localhost:8000';
    const shortUrl = link?.short_url || `${BASE_URL}/${link?.short_code}`;
    if (shortUrl) {
      const result = await copyToClipboard(shortUrl);
      if (result.success) {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-grow flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </main>
      </div>
    );
  }

  if (error || !link) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-grow flex items-center justify-center">
          <div className="text-center">
            <p className="text-error mb-4">{error || 'Link not found'}</p>
            <Link to="/dashboard">
              <Button>Back to Dashboard</Button>
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-grow bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Link to="/dashboard" className="text-primary hover:underline mb-4 inline-block">
            ← Back to Dashboard
          </Link>

          {/* Link Information */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
            <div className="flex justify-between items-start mb-4">
              <div className="flex-1">
                <h1 className="text-2xl font-bold text-text-primary mb-2">Link Details</h1>
                <div className="space-y-2">
                  <div>
                    <span className="text-text-secondary text-sm">Original URL:</span>
                    <a
                      href={link.original_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline ml-2 break-all"
                    >
                      {link.original_url}
                    </a>
                  </div>
                  <div>
                    <span className="text-text-secondary text-sm">Short URL:</span>
                    <span className="font-mono text-primary ml-2">
                      {link.short_url || `${import.meta.env.VITE_BASE_URL || 'http://localhost:8000'}/${link.short_code}`}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleCopy}
                      className="ml-2"
                    >
                      {copied ? 'Copied!' : 'Copy'}
                    </Button>
                  </div>
                  <div>
                    <span className="text-text-secondary text-sm">Short Code:</span>
                    <span className="font-mono ml-2">{link.short_code}</span>
                  </div>
                  <div>
                    <span className="text-text-secondary text-sm">Status:</span>
                    <span className={`ml-2 font-medium ${link.is_active ? 'text-success' : 'text-error'}`}>
                      {link.is_active ? 'Active' : 'Disabled'}
                    </span>
                  </div>
                  <div>
                    <span className="text-text-secondary text-sm">Created:</span>
                    <span className="ml-2">{formatDate(link.created_at)}</span>
                  </div>
                  <div>
                    <span className="text-text-secondary text-sm">Total Clicks:</span>
                    <span className="ml-2 font-bold text-primary">{link.click_count}</span>
                  </div>
                </div>
              </div>
              <div className="flex space-x-2">
                <Button
                  variant={link.is_active ? 'warning' : 'success'}
                  onClick={handleToggleActive}
                >
                  {link.is_active ? 'Disable' : 'Enable'}
                </Button>
                <Button
                  variant="error"
                  onClick={handleDelete}
                >
                  Delete
                </Button>
              </div>
            </div>
          </div>

          {/* Analytics */}
          {analytics && (
            <div className="space-y-6">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-xl font-bold text-text-primary mb-4">Click Analytics</h2>
                <AnalyticsChart data={analytics.clicks_by_day || []} />
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-xl font-bold text-text-primary mb-4">Recent Clicks</h2>
                <ClickList clicks={analytics.recent_clicks || []} />
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default LinkDetails;

