import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { formatDate } from '../../utils/date';

const AnalyticsChart = ({ data }) => {
  // Handle both array and object formats
  let chartData = [];
  
  if (!data) {
    return (
      <div className="text-center py-8 text-text-secondary">
        No analytics data available yet
      </div>
    );
  }

  // If data is an array (expected format)
  if (Array.isArray(data)) {
    if (data.length === 0) {
      return (
        <div className="text-center py-8 text-text-secondary">
          No analytics data available yet
        </div>
      );
    }
    chartData = data.map(item => ({
      date: formatDate(item.day),
      clicks: item.count,
    }));
  } 
  // If data is an object (fallback for backend dictionary format)
  else if (typeof data === 'object') {
    const entries = Object.entries(data);
    if (entries.length === 0) {
      return (
        <div className="text-center py-8 text-text-secondary">
          No analytics data available yet
        </div>
      );
    }
    chartData = entries.map(([day, count]) => ({
      date: formatDate(day),
      clicks: count,
    })).sort((a, b) => new Date(a.date) - new Date(b.date));
  } 
  else {
    return (
      <div className="text-center py-8 text-text-secondary">
        No analytics data available yet
      </div>
    );
  }

  return (
    <div className="w-full h-64">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Line type="monotone" dataKey="clicks" stroke="#3B82F6" strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default AnalyticsChart;

