import React from 'react';
import { formatDateTime } from '../../utils/date';

const ClickList = ({ clicks }) => {
  if (!clicks || clicks.length === 0) {
    return (
      <div className="text-center py-8 text-text-secondary">
        No clicks recorded yet
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">
              Date & Time
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">
              IP Address
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">
              User Agent
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">
              Referrer
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {clicks.map((click) => (
            <tr key={click.id}>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-text-primary">
                {formatDateTime(click.clicked_at)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-text-secondary">
                {click.ip_address === '127.0.0.1' || click.ip_address === '::1' ? (
                  <span title="Localhost - This is expected when testing locally">
                    {click.ip_address} <span className="text-xs text-text-secondary">(localhost)</span>
                  </span>
                ) : (
                  click.ip_address || 'N/A'
                )}
              </td>
              <td className="px-6 py-4 text-sm text-text-secondary">
                <div className="max-w-xs truncate" title={click.user_agent}>
                  {click.user_agent || 'N/A'}
                </div>
              </td>
              <td className="px-6 py-4 text-sm text-text-secondary">
                {click.referrer ? (
                  <a
                    href={click.referrer}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline truncate block max-w-xs"
                  >
                    {click.referrer}
                  </a>
                ) : (
                  'N/A'
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ClickList;

