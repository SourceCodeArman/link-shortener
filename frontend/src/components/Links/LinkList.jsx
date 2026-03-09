import React from 'react';
import LinkCard from './LinkCard.jsx';

const LinkList = ({ links, onDelete, onToggleActive, onEdit, loading }) => {
  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!links || links.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-text-secondary">No links found. Create your first link to get started!</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4">
      {links.map((link) => (
        <LinkCard
          key={link.id}
          link={link}
          onDelete={onDelete}
          onToggleActive={onToggleActive}
          onEdit={onEdit}
        />
      ))}
    </div>
  );
};

export default LinkList;

