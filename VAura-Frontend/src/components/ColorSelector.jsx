import React, { useState } from 'react';
import { Info as InfoIcon, Palette as PaletteIcon, Building as BuildingOfficeIcon } from 'lucide-react';

const ColorSelector = ({ 
  value, 
  onChange, 
  error, 
  label = "Color", 
  tooltip = "Select a color",
  previewIcon: PreviewIcon = BuildingOfficeIcon,
  required = false 
}) => {
  const [showTooltip, setShowTooltip] = useState(false);

  // Predefined color options for quick selection
  const colorOptions = [
    { color: '#3B82F6', name: 'Blue' },
    { color: '#10B981', name: 'Green' },
    { color: '#F59E0B', name: 'Yellow' },
    { color: '#EF4444', name: 'Red' },
    { color: '#8B5CF6', name: 'Purple' },
    { color: '#F97316', name: 'Orange' },
    { color: '#06B6D4', name: 'Cyan' },
    { color: '#84CC16', name: 'Lime' },
    { color: '#EC4899', name: 'Pink' },
    { color: '#6B7280', name: 'Gray' },
    { color: '#14B8A6', name: 'Teal' },
    { color: '#F43F5E', name: 'Rose' },
  ];

  const handleColorChange = (color) => {
    onChange(color);
  };

  const isValidHexColor = (color) => {
    return /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(color);
  };

  return (
    <div className="space-y-4">
      {/* Label with tooltip */}
      <div className="flex items-center space-x-2">
        <label className="form-label mb-0">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
        {tooltip && (
          <div className="relative">
            <button
              type="button"
              onMouseEnter={() => setShowTooltip(true)}
              onMouseLeave={() => setShowTooltip(false)}
              className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300"
            >
              <InfoIcon className="h-4 w-4" />
            </button>
            {showTooltip && (
              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg shadow-lg whitespace-nowrap z-10">
                <div className="flex items-center space-x-2">
                  <PaletteIcon className="h-4 w-4" />
                  <span>{tooltip}</span>
                </div>
                <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
              </div>
            )}
          </div>
        )}
      </div>
      
      {/* Color Input Section */}
      <div className="flex items-center space-x-4">
        {/* HTML Color Picker */}
        <input
          type="color"
          value={value || '#3B82F6'}
          onChange={(e) => handleColorChange(e.target.value)}
          className="w-12 h-12 border border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer"
          title="Color picker"
        />
        
        {/* Text Input */}
        <div className="flex-1">
          <input
            type="text"
            value={value || ''}
            onChange={(e) => handleColorChange(e.target.value)}
            placeholder="#3B82F6"
            className={`form-input ${error ? 'border-red-500 focus:border-red-500' : ''}`}
          />
        </div>
        
        {/* Preview */}
        {value && isValidHexColor(value) && (
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">Preview:</span>
            <div 
              className="w-8 h-8 rounded-lg flex items-center justify-center shadow-sm"
              style={{ backgroundColor: value }}
            >
              <PreviewIcon className="h-4 w-4 text-white" />
            </div>
          </div>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <p className="text-red-500 text-sm">{error}</p>
      )}

      {/* Quick Color Selection */}
      <div>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Quick colors:</p>
        <div className="flex flex-wrap gap-2">
          {colorOptions.map(({ color, name }) => (
            <button
              key={color}
              type="button"
              onClick={() => handleColorChange(color)}
              className={`w-8 h-8 rounded-lg border-2 transition-all ${
                value === color 
                  ? 'border-gray-600 dark:border-gray-400 ring-2 ring-blue-500' 
                  : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
              }`}
              style={{ backgroundColor: color }}
              title={`${name} (${color})`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default ColorSelector; 