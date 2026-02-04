/**
 * SEO Utility Functions
 * Additional SEO helpers and utilities
 */

/**
 * Generate breadcrumb structured data
 * @param {Array} breadcrumbs - Array of breadcrumb objects with name and url
 * @returns {Object} Structured data object
 */
export const generateBreadcrumbStructuredData = (breadcrumbs) => {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": breadcrumbs.map((crumb, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": crumb.name,
      "item": crumb.url
    }))
  };
};

/**
 * Generate organization structured data
 * @param {Object} orgData - Organization information
 * @returns {Object} Structured data object
 */
export const generateOrganizationStructuredData = (orgData) => {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": orgData.name || "VAura",
    "url": orgData.url || "https://vaura.com",
    "logo": orgData.logo || "https://vaura.com/logo.png",
    "description": orgData.description || "Modern HR management system for comprehensive workforce management",
    "contactPoint": {
      "@type": "ContactPoint",
      "telephone": orgData.phone || "+1-555-0123",
      "contactType": "customer service",
      "email": orgData.email || "support@vaura.com"
    },
    "sameAs": [
      "https://twitter.com/vaura",
      "https://linkedin.com/company/vaura",
      "https://facebook.com/vaura"
    ]
  };
};

/**
 * Generate FAQ structured data
 * @param {Array} faqs - Array of FAQ objects with question and answer
 * @returns {Object} Structured data object
 */
export const generateFAQStructuredData = (faqs) => {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map(faq => ({
      "@type": "Question",
      "name": faq.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.answer
      }
    }))
  };
};

/**
 * Generate product structured data
 * @param {Object} productData - Product information
 * @returns {Object} Structured data object
 */
export const generateProductStructuredData = (productData) => {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": productData.name || "VAura HR Management System",
    "description": productData.description || "Comprehensive HR management system",
    "url": productData.url || "https://vaura.com",
    "applicationCategory": "BusinessApplication",
    "operatingSystem": "Web Browser",
    "offers": {
      "@type": "Offer",
      "price": productData.price || "0",
      "priceCurrency": productData.currency || "USD",
      "availability": "https://schema.org/InStock"
    },
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": productData.rating || "4.8",
      "reviewCount": productData.reviewCount || "150"
    }
  };
};

/**
 * Generate article structured data
 * @param {Object} articleData - Article information
 * @returns {Object} Structured data object
 */
export const generateArticleStructuredData = (articleData) => {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": articleData.title,
    "description": articleData.description,
    "image": articleData.image,
    "author": {
      "@type": "Person",
      "name": articleData.author || "VAura Team"
    },
    "publisher": {
      "@type": "Organization",
      "name": "VAura",
      "logo": {
        "@type": "ImageObject",
        "url": "https://vaura.com/logo.png"
      }
    },
    "datePublished": articleData.publishedDate,
    "dateModified": articleData.modifiedDate || articleData.publishedDate
  };
};

/**
 * Generate local business structured data
 * @param {Object} businessData - Business information
 * @returns {Object} Structured data object
 */
export const generateLocalBusinessStructuredData = (businessData) => {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": businessData.name,
    "description": businessData.description,
    "url": businessData.url,
    "telephone": businessData.phone,
    "address": {
      "@type": "PostalAddress",
      "streetAddress": businessData.address?.street,
      "addressLocality": businessData.address?.city,
      "addressRegion": businessData.address?.state,
      "postalCode": businessData.address?.zipCode,
      "addressCountry": businessData.address?.country
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": businessData.coordinates?.lat,
      "longitude": businessData.coordinates?.lng
    },
    "openingHours": businessData.openingHours,
    "priceRange": businessData.priceRange
  };
};

/**
 * Generate event structured data
 * @param {Object} eventData - Event information
 * @returns {Object} Structured data object
 */
export const generateEventStructuredData = (eventData) => {
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    "name": eventData.name,
    "description": eventData.description,
    "startDate": eventData.startDate,
    "endDate": eventData.endDate,
    "location": {
      "@type": "Place",
      "name": eventData.location?.name,
      "address": {
        "@type": "PostalAddress",
        "streetAddress": eventData.location?.address?.street,
        "addressLocality": eventData.location?.address?.city,
        "addressRegion": eventData.location?.address?.state,
        "postalCode": eventData.location?.address?.zipCode,
        "addressCountry": eventData.location?.address?.country
      }
    },
    "organizer": {
      "@type": "Organization",
      "name": eventData.organizer?.name || "VAura",
      "url": eventData.organizer?.url || "https://vaura.com"
    },
    "offers": {
      "@type": "Offer",
      "price": eventData.price || "0",
      "priceCurrency": eventData.currency || "USD",
      "availability": "https://schema.org/InStock"
    }
  };
};

/**
 * Generate job posting structured data
 * @param {Object} jobData - Job posting information
 * @returns {Object} Structured data object
 */
export const generateJobPostingStructuredData = (jobData) => {
  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    "title": jobData.title,
    "description": jobData.description,
    "datePosted": jobData.datePosted,
    "validThrough": jobData.validThrough,
    "employmentType": jobData.employmentType,
    "hiringOrganization": {
      "@type": "Organization",
      "name": jobData.company?.name,
      "sameAs": jobData.company?.website
    },
    "jobLocation": {
      "@type": "Place",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": jobData.location?.street,
        "addressLocality": jobData.location?.city,
        "addressRegion": jobData.location?.state,
        "postalCode": jobData.location?.zipCode,
        "addressCountry": jobData.location?.country
      }
    },
    "baseSalary": {
      "@type": "MonetaryAmount",
      "currency": jobData.salary?.currency,
      "value": {
        "@type": "QuantitativeValue",
        "minValue": jobData.salary?.min,
        "maxValue": jobData.salary?.max,
        "unitText": jobData.salary?.unit || "YEAR"
      }
    },
    "qualifications": jobData.qualifications,
    "responsibilities": jobData.responsibilities,
    "skills": jobData.skills
  };
};

/**
 * Generate review structured data
 * @param {Array} reviews - Array of review objects
 * @returns {Object} Structured data object
 */
export const generateReviewStructuredData = (reviews) => {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": "VAura HR Management System",
    "review": reviews.map(review => ({
      "@type": "Review",
      "reviewRating": {
        "@type": "Rating",
        "ratingValue": review.rating,
        "bestRating": "5"
      },
      "author": {
        "@type": "Person",
        "name": review.author
      },
      "reviewBody": review.text,
      "datePublished": review.date
    }))
  };
};

/**
 * Generate course structured data
 * @param {Object} courseData - Course information
 * @returns {Object} Structured data object
 */
export const generateCourseStructuredData = (courseData) => {
  return {
    "@context": "https://schema.org",
    "@type": "Course",
    "name": courseData.name,
    "description": courseData.description,
    "provider": {
      "@type": "Organization",
      "name": courseData.provider?.name || "VAura",
      "sameAs": courseData.provider?.url || "https://vaura.com"
    },
    "courseMode": courseData.mode || "online",
    "educationalLevel": courseData.level,
    "timeRequired": courseData.duration,
    "inLanguage": courseData.language || "en",
    "offers": {
      "@type": "Offer",
      "price": courseData.price || "0",
      "priceCurrency": courseData.currency || "USD"
    }
  };
};

/**
 * Generate video structured data
 * @param {Object} videoData - Video information
 * @returns {Object} Structured data object
 */
export const generateVideoStructuredData = (videoData) => {
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    "name": videoData.title,
    "description": videoData.description,
    "thumbnailUrl": videoData.thumbnail,
    "uploadDate": videoData.uploadDate,
    "duration": videoData.duration,
    "contentUrl": videoData.url,
    "embedUrl": videoData.embedUrl,
    "publisher": {
      "@type": "Organization",
      "name": "VAura",
      "logo": {
        "@type": "ImageObject",
        "url": "https://vaura.com/logo.png"
      }
    }
  };
};

/**
 * Generate how-to structured data
 * @param {Object} howToData - How-to information
 * @returns {Object} Structured data object
 */
export const generateHowToStructuredData = (howToData) => {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    "name": howToData.name,
    "description": howToData.description,
    "image": howToData.image,
    "totalTime": howToData.totalTime,
    "estimatedCost": {
      "@type": "MonetaryAmount",
      "currency": howToData.cost?.currency || "USD",
      "value": howToData.cost?.value || "0"
    },
    "supply": howToData.supplies?.map(supply => ({
      "@type": "HowToSupply",
      "name": supply.name
    })),
    "tool": howToData.tools?.map(tool => ({
      "@type": "HowToTool",
      "name": tool.name
    })),
    "step": howToData.steps?.map((step, index) => ({
      "@type": "HowToStep",
      "position": index + 1,
      "name": step.name,
      "text": step.text,
      "image": step.image,
      "url": step.url
    }))
  };
};

/**
 * Inject structured data into the page
 * @param {Object} structuredData - The structured data object
 * @param {string} id - Unique ID for the script tag
 */
export const injectStructuredData = (structuredData, id = 'structured-data') => {
  // Remove existing structured data with the same ID
  const existingScript = document.getElementById(id);
  if (existingScript) {
    existingScript.remove();
  }

  // Create new script tag with structured data
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.id = id;
  script.textContent = JSON.stringify(structuredData);
  document.head.appendChild(script);
};

/**
 * Generate meta tags for social sharing
 * @param {Object} data - Social sharing data
 * @returns {Object} Meta tags object
 */
export const generateSocialMetaTags = (data) => {
  return {
    'og:title': data.title,
    'og:description': data.description,
    'og:image': data.image,
    'og:url': data.url,
    'og:type': data.type || 'website',
    'og:site_name': data.siteName || 'VAura',
    'twitter:card': 'summary_large_image',
    'twitter:title': data.title,
    'twitter:description': data.description,
    'twitter:image': data.image,
    'twitter:creator': data.twitterCreator || '@vaura',
    'twitter:site': data.twitterSite || '@vaura'
  };
};

/**
 * Generate canonical URL
 * @param {string} path - The path to make canonical
 * @param {string} baseUrl - The base URL (default: https://vaura.com)
 * @returns {string} Canonical URL
 */
export const generateCanonicalUrl = (path, baseUrl = 'https://vaura.com') => {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${baseUrl}${cleanPath}`;
};

/**
 * Generate robots meta content
 * @param {Object} options - Robots options
 * @returns {string} Robots meta content
 */
export const generateRobotsContent = (options = {}) => {
  const {
    index = true,
    follow = true,
    noarchive = false,
    nosnippet = false,
    noimageindex = false,
    nocache = false
  } = options;

  const directives = [];
  
  if (!index) directives.push('noindex');
  if (!follow) directives.push('nofollow');
  if (noarchive) directives.push('noarchive');
  if (nosnippet) directives.push('nosnippet');
  if (noimageindex) directives.push('noimageindex');
  if (nocache) directives.push('nocache');
  
  if (directives.length === 0) {
    directives.push('index', 'follow');
  }
  
  return directives.join(', ');
};
