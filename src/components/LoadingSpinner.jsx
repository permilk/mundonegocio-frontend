// components/LoadingSpinner.jsx
import React from 'react';
import { Loader } from 'lucide-react';
import './LoadingSpinner.css';

const LoadingSpinner = ({ fullScreen = false, message = 'Cargando...' }) => {
  if (fullScreen) {
    return (
      <div className="loading-spinner-fullscreen">
        <Loader size={48} className="spinner" />
        <p>{message}</p>
      </div>
    );
  }

  return (
    <div className="loading-spinner">
      <Loader size={24} className="spinner" />
      <span>{message}</span>
    </div>
  );
};

export default LoadingSpinner;
