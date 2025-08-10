// utils/formatters.ts - Utility functions for formatting data

export const formatLocation = (location: string | { city?: string; state?: string; country?: string[] } | undefined): string => {
  if (!location) {
    return 'Location not specified';
  }
  
  if (typeof location === 'string') {
    return location;
  }
  
  if (typeof location === 'object') {
    const parts: string[] = [];
    
    if (location.city) {
      parts.push(location.city);
    }
    
    if (location.state) {
      parts.push(location.state);
    }
    
    return parts.length > 0 ? parts.join(', ') : 'Location not specified';
  }
  
  return 'Location not specified';
};

export const formatCompanyName = (company: string | undefined): string => {
  return company || 'Company not specified';
};

export const formatJobTitle = (title: string | undefined): string => {
  return title || 'Job title not specified';
};
