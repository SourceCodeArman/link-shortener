import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../common/Button';
import { copyToClipboard } from '../../utils/clipboard';
import { formatDate } from '../../utils/date';
import { formatRelativeTime } from '../../utils/date';

const LinkCard = ({ link, onDelete, onToggleActive, onEdit }) => {
  const [copied, setCopied] = useState(false);
  const BASE_URL = import.meta.env.VITE_BASE_URL || 'http://localhost:8000';
  const shortUrl = link.short_url || `${BASE_URL}/${link.short_code}`;

  const handleCopy = async () => {
    const result = await copyToClipboard(shortUrl);
    if (result.success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-text-primary mb-2">
            <a
              href={link.original_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline truncate block"
            >
              {link.original_url}
            </a>
          </h3>
          <div className="flex items-center space-x-4 mb-2">
            <span className="text-primary font-mono text-sm">{shortUrl}</span>
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopy}
            >
              {copied ? 'Copied!' : 'Copy'}
            </Button>
          </div>
          <div className="flex items-center space-x-4 text-sm text-text-secondary">
            <span>{link.click_count} clicks</span>
            <span>•</span>
            <span>Created {formatRelativeTime(link.created_at)}</span>
            {link.is_active ? (
              <span className="text-success font-medium">Active</span>
            ) : (
              <span className="text-error font-medium">Disabled</span>
            )}
          </div>
        </div>
      </div>
      
      <div className="flex items-center space-x-2 mt-4">
        <Link to={`/links/${link.id}`}>
          <Button variant="outline" size="sm">
            View Analytics
          </Button>
        </Link>
        {onEdit && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onEdit(link)}
          >
            Edit
          </Button>
        )}
        {onToggleActive && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onToggleActive(link)}
          >
            {link.is_active ? 'Disable' : 'Enable'}
          </Button>
        )}
        {onDelete && (
          <Button
            variant="error"
            size="sm"
            onClick={() => onDelete(link)}
          >
            Delete
          </Button>
        )}
      </div>
    </div>
  );
};

export default LinkCard;

