const NODE_ENV = process.env.NODE_ENV || 'development';

export const logger = {
  info: (message, data = null) => {
    if (NODE_ENV !== 'test') {
      console.log(`[INFO] ${new Date().toISOString()}: ${message}`, data || '');
    }
  },
  error: (message, error = null) => {
    console.error(`[ERROR] ${new Date().toISOString()}: ${message}`, error || '');
  },
  warn: (message, data = null) => {
    console.warn(`[WARN] ${new Date().toISOString()}: ${message}`, data || '');
  },
  debug: (message, data = null) => {
    if (NODE_ENV === 'development') {
      console.log(`[DEBUG] ${new Date().toISOString()}: ${message}`, data || '');
    }
  },
};
