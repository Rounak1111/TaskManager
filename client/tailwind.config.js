export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        priority: {
          low: '#10b981',
          medium: '#f59e0b',
          high: '#f97316',
          critical: '#ef4444',
        },
        status: {
          todo: '#9ca3af',
          in_progress: '#3b82f6',
          review: '#8b5cf6',
          done: '#10b981',
        },
      },
    },
  },
  plugins: [],
};
