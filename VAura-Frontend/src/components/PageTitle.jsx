import React from 'react';
import { useSEO, generateSEOConfig } from '../hooks/useSEO';

/**
 * Dynamic Page Title Component
 * Automatically updates page title and meta tags based on route and data
 */
const PageTitle = ({ 
  route, 
  data = {}, 
  customTitle = null, 
  customDescription = null,
  noIndex = false 
}) => {
  // Generate SEO config based on route and data
  const seoConfig = customTitle || customDescription 
    ? {
        title: customTitle || generateSEOConfig(route, data).title,
        description: customDescription || generateSEOConfig(route, data).description,
        ...generateSEOConfig(route, data)
      }
    : generateSEOConfig(route, data);

  // Apply SEO configuration
  useSEO({
    ...seoConfig,
    noIndex
  });

  return null; // This component doesn't render anything
};

export default PageTitle;
