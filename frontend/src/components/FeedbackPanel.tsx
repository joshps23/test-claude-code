import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FeedbackItem } from '../types';

interface FeedbackPanelProps {
  feedbackItems: FeedbackItem[];
  currentTime: number;
  onTimestampClick: (timestamp: number) => void;
}

const FeedbackPanel: React.FC<FeedbackPanelProps> = ({
  feedbackItems,
  currentTime,
  onTimestampClick,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('All');

  // Get unique categories and severities
  const categories = ['All', ...new Set(feedbackItems.map((item) => item.category))];
  const severities = ['All', ...new Set(feedbackItems.map((item) => item.severity))];

  // Filter feedback items
  const filteredItems = feedbackItems.filter((item) => {
    const categoryMatch = selectedCategory === 'All' || item.category === selectedCategory;
    const severityMatch = selectedSeverity === 'All' || item.severity === selectedSeverity;
    return categoryMatch && severityMatch;
  });

  // Determine if feedback item is currently active (within 3 seconds)
  const isActive = (timestamp: number) => {
    return Math.abs(currentTime - timestamp) < 3;
  };

  // Get severity color
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'Critical':
        return 'bg-red-100 border-red-300 text-red-800';
      case 'Moderate':
        return 'bg-yellow-100 border-yellow-300 text-yellow-800';
      case 'Good':
        return 'bg-green-100 border-green-300 text-green-800';
      case 'Excellent':
        return 'bg-blue-100 border-blue-300 text-blue-800';
      default:
        return 'bg-gray-100 border-gray-300 text-gray-800';
    }
  };

  // Get category icon
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Safety':
        return '⚠️';
      case 'Technique':
        return '🎯';
      case 'Form':
        return '💪';
      case 'Strength':
        return '🏋️';
      case 'Flexibility':
        return '🤸';
      case 'Positive':
        return '✅';
      default:
        return '📋';
    }
  };

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Header */}
      <div className="p-4 bg-white border-b border-gray-200">
        <h2 className="text-xl font-bold text-gray-800 mb-4">
          Feedback ({filteredItems.length})
        </h2>

        {/* Filters */}
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Severity
            </label>
            <select
              value={selectedSeverity}
              onChange={(e) => setSelectedSeverity(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {severities.map((sev) => (
                <option key={sev} value={sev}>
                  {sev}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Feedback Items */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {filteredItems.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No feedback items match the selected filters
          </div>
        ) : (
          filteredItems.map((item) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`bg-white rounded-lg border-2 p-4 cursor-pointer transition-all hover:shadow-lg ${
                isActive(item.timestamp)
                  ? 'border-blue-500 shadow-lg ring-2 ring-blue-200'
                  : 'border-gray-200'
              }`}
              onClick={() => onTimestampClick(item.timestamp)}
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <span className="text-2xl">{getCategoryIcon(item.category)}</span>
                  <div>
                    <h3 className="font-semibold text-gray-800">{item.title}</h3>
                    <p className="text-xs text-gray-500">{item.category}</p>
                  </div>
                </div>
                <div className="flex flex-col items-end space-y-1">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onTimestampClick(item.timestamp);
                    }}
                    className="px-3 py-1 bg-blue-500 text-white text-xs font-mono rounded hover:bg-blue-600 transition-colors"
                  >
                    {item.timestamp_formatted}
                  </button>
                  <span
                    className={`px-2 py-1 text-xs font-semibold rounded border ${getSeverityColor(
                      item.severity
                    )}`}
                  >
                    {item.severity}
                  </span>
                </div>
              </div>

              {/* Description */}
              <p className="text-sm text-gray-700 mb-2">{item.description}</p>

              {/* Coaching Tip */}
              {item.coaching_tip && (
                <div className="mt-3 p-2 bg-blue-50 border-l-4 border-blue-500 rounded">
                  <p className="text-xs font-semibold text-blue-800 mb-1">
                    💡 Coaching Tip
                  </p>
                  <p className="text-xs text-blue-700">{item.coaching_tip}</p>
                </div>
              )}
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};

export default FeedbackPanel;
