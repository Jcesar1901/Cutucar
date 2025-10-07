// Utility functions for date formatting

export const formatDateTimeBR = (dateString) => {
  if (!dateString) return 'N/A';
  
  // Remove the 'Z' timezone indicator and treat as local time
  const cleanDateString = dateString.replace('Z', '');
  const date = new Date(cleanDateString);
  
  // Format as Brazilian date/time
  return date.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit', 
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
};

export const formatDateForInput = (dateString) => {
  if (!dateString) return '';
  
  // Remove timezone and convert to YYYY-MM-DDTHH:MM format for datetime-local input
  const cleanDateString = dateString.replace('Z', '').slice(0, 16);
  return cleanDateString;
};