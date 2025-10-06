import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx'; // Ensure this points to your App.js
import './index.css'; // This is Vite's default global CSS file

// Import React Flow CSS - This is CRITICAL for React Flow to display correctly
import '@xyflow/react/dist/style.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);