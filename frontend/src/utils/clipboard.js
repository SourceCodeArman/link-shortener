/**
 * Clipboard utilities
 */

/**
 * Copy text to clipboard
 */
export const copyToClipboard = async (text) => {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return { success: true, error: null };
    } else {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand('copy');
        document.body.removeChild(textArea);
        return { success: true, error: null };
      } catch (err) {
        document.body.removeChild(textArea);
        return { success: false, error: 'Failed to copy to clipboard' };
      }
    }
  } catch (error) {
    return { success: false, error: error.message || 'Failed to copy to clipboard' };
  }
};

