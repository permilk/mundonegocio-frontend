// components/NotFound.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, AlertCircle } from 'lucide-react';
import './NotFound.css';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="not-found-container">
      <div className="not-found-content">
        <AlertCircle size={80} className="not-found-icon" />
        <h1>404</h1>
        <h2>Página No Encontrada</h2>
        <p>Lo sentimos, la página que buscas no existe.</p>
        <button onClick={() => navigate('/dashboard')} className="home-button">
          <Home size={20} />
          <span>Volver al Dashboard</span>
        </button>
      </div>
    </div>
  );
};

export default NotFound;
