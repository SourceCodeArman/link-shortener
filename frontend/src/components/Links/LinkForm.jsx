import React, { useState } from 'react';
import Input from '../common/Input';
import Button from '../common/Button';
import { validateURL, validateShortCode } from '../../utils/validation';

const LinkForm = ({ onSubmit, initialData = null, loading = false, onCancel }) => {
  const [formData, setFormData] = useState({
    original_url: initialData?.original_url || '',
    short_code: initialData?.short_code || '',
    is_active: initialData?.is_active !== undefined ? initialData.is_active : true,
  });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: null,
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validate form
    const newErrors = {};
    const urlValidation = validateURL(formData.original_url);
    if (!urlValidation.isValid) {
      newErrors.original_url = urlValidation.error;
    }
    
    if (formData.short_code) {
      const codeValidation = validateShortCode(formData.short_code);
      if (!codeValidation.isValid) {
        newErrors.short_code = codeValidation.error;
      }
    }
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Original URL"
        name="original_url"
        type="url"
        value={formData.original_url}
        onChange={handleChange}
        placeholder="https://example.com"
        error={errors.original_url}
        required
        disabled={loading}
      />
      
      <Input
        label="Custom Short Code (Optional)"
        name="short_code"
        type="text"
        value={formData.short_code}
        onChange={handleChange}
        placeholder="my-link"
        error={errors.short_code}
        disabled={loading || !!initialData}
      />
      
      {initialData && (
        <div className="flex items-center">
          <input
            type="checkbox"
            id="is_active"
            name="is_active"
            checked={formData.is_active}
            onChange={handleChange}
            disabled={loading}
            className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
          />
          <label htmlFor="is_active" className="ml-2 block text-sm text-text-primary">
            Link is active
          </label>
        </div>
      )}
      
      <div className="flex space-x-3">
        <Button
          type="submit"
          variant="primary"
          loading={loading}
          disabled={loading}
        >
          {initialData ? 'Update Link' : 'Create Link'}
        </Button>
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
};

export default LinkForm;

