import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getUserLinks, createLink, updateLink, deleteLink } from '../api/links';
import LinkForm from '../components/Links/LinkForm';
import LinkList from '../components/Links/LinkList';
import Navbar from '../components/Layout/Navbar';
import Footer from '../components/Layout/Footer';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';

const Dashboard = () => {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingLink, setEditingLink] = useState(null);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchLinks();
  }, [isAuthenticated, navigate]);

  const fetchLinks = async () => {
    try {
      setLoading(true);
      const response = await getUserLinks();
      setLinks(response.data.results || response.data);
    } catch (err) {
      setError('Failed to load links');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateLink = async (formData) => {
    try {
      setCreating(true);
      setError('');
      const response = await createLink(
        formData.original_url,
        formData.short_code || null
      );
      setLinks(prev => [response.data, ...prev]);
      setShowCreateForm(false);
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.original_url?.[0] || 'Failed to create link');
    } finally {
      setCreating(false);
    }
  };

  const handleUpdateLink = async (formData) => {
    try {
      setCreating(true);
      setError('');
      const response = await updateLink(editingLink.id, {
        original_url: formData.original_url,
        is_active: formData.is_active,
      });
      // Merge response data with existing link data to preserve all fields
      setLinks(prev => prev.map(link => 
        link.id === editingLink.id ? { ...link, ...response.data } : link
      ));
      setEditingLink(null);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update link');
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteLink = async (link) => {
    if (!window.confirm('Are you sure you want to delete this link?')) {
      return;
    }
    try {
      await deleteLink(link.id);
      setLinks(prev => prev.filter(l => l.id !== link.id));
    } catch (err) {
      setError('Failed to delete link');
    }
  };

  const handleToggleActive = async (link) => {
    try {
      const response = await updateLink(link.id, {
        is_active: !link.is_active,
      });
      // Merge response data with existing link data to preserve all fields
      setLinks(prev => prev.map(l => 
        l.id === link.id ? { ...l, ...response.data } : l
      ));
    } catch (err) {
      setError('Failed to update link');
    }
  };

  const filteredLinks = links.filter(link => {
    if (!link) return false;
    // If no search term, show all links
    if (!searchTerm.trim()) return true;
    
    const searchLower = searchTerm.toLowerCase();
    const urlMatch = link.original_url?.toLowerCase()?.includes(searchLower) || false;
    const codeMatch = link.short_code?.toLowerCase()?.includes(searchLower) || false;
    return urlMatch || codeMatch;
  });

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-grow bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-text-primary mb-2">
              Welcome, {user?.username}!
            </h1>
            <p className="text-text-secondary">Manage your shortened links</p>
          </div>

          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex-1 max-w-md">
              <input
                type="text"
                placeholder="Search links..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <Button
              variant="primary"
              onClick={() => setShowCreateForm(true)}
            >
              Create New Link
            </Button>
          </div>

          <LinkList
            links={filteredLinks}
            onDelete={handleDeleteLink}
            onToggleActive={handleToggleActive}
            onEdit={setEditingLink}
            loading={loading}
          />

          {/* Statistics */}
          {!loading && links.length > 0 && (
            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white rounded-lg p-6 shadow-sm">
                <h3 className="text-text-secondary text-sm font-medium mb-1">Total Links</h3>
                <p className="text-3xl font-bold text-text-primary">{links.length}</p>
              </div>
              <div className="bg-white rounded-lg p-6 shadow-sm">
                <h3 className="text-text-secondary text-sm font-medium mb-1">Total Clicks</h3>
                <p className="text-3xl font-bold text-text-primary">
                  {links.reduce((sum, link) => sum + link.click_count, 0)}
                </p>
              </div>
              <div className="bg-white rounded-lg p-6 shadow-sm">
                <h3 className="text-text-secondary text-sm font-medium mb-1">Active Links</h3>
                <p className="text-3xl font-bold text-success">
                  {links.filter(link => link.is_active).length}
                </p>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Create Link Modal */}
      <Modal
        isOpen={showCreateForm}
        onClose={() => {
          setShowCreateForm(false);
          setError('');
        }}
        title="Create New Link"
      >
        <LinkForm
          onSubmit={handleCreateLink}
          loading={creating}
          onCancel={() => {
            setShowCreateForm(false);
            setError('');
          }}
        />
      </Modal>

      {/* Edit Link Modal */}
      <Modal
        isOpen={!!editingLink}
        onClose={() => {
          setEditingLink(null);
          setError('');
        }}
        title="Edit Link"
      >
        <LinkForm
          initialData={editingLink}
          onSubmit={handleUpdateLink}
          loading={creating}
          onCancel={() => {
            setEditingLink(null);
            setError('');
          }}
        />
      </Modal>

      <Footer />
    </div>
  );
};

export default Dashboard;

