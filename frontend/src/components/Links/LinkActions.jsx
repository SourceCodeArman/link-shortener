import React, { useState } from 'react';
import Button from '../common/Button';
import Modal from '../common/Modal';

const LinkActions = ({ link, onDelete, onToggleActive, onEdit }) => {
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const handleDelete = () => {
    onDelete(link);
    setShowDeleteModal(false);
  };

  return (
    <>
      <div className="flex items-center space-x-2">
        {onEdit && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => onEdit(link)}
          >
            Edit
          </Button>
        )}
        {onToggleActive && (
          <Button
            variant={link.is_active ? 'warning' : 'success'}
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
            onClick={() => setShowDeleteModal(true)}
          >
            Delete
          </Button>
        )}
      </div>

      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete Link"
      >
        <p className="text-text-secondary mb-4">
          Are you sure you want to delete this link? This action cannot be undone.
        </p>
        <div className="flex justify-end space-x-3">
          <Button
            variant="outline"
            onClick={() => setShowDeleteModal(false)}
          >
            Cancel
          </Button>
          <Button
            variant="error"
            onClick={handleDelete}
          >
            Delete
          </Button>
        </div>
      </Modal>
    </>
  );
};

export default LinkActions;

