// components/ExportMenu.jsx
import React, { useState } from 'react';
import { X, FileSpreadsheet, FileText, Share2, Download } from 'lucide-react';
import './ExportMenu.css';

const ExportMenu = ({ onExport, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [exportType, setExportType] = useState(null);

  const handleExport = async (format) => {
    setLoading(true);
    setExportType(format);
    
    try {
      await onExport(format);
    } catch (error) {
      console.error('Export error:', error);
      alert('Error al exportar: ' + error.message);
    } finally {
      setLoading(false);
      setExportType(null);
      onClose();
    }
  };

  const exportOptions = [
    {
      id: 'excel',
      icon: FileSpreadsheet,
      title: 'Exportar a Excel',
      description: 'Descarga datos en formato .xlsx',
      color: '#10B981',
      format: 'xlsx'
    },
    {
      id: 'pdf',
      icon: FileText,
      title: 'Exportar a PDF',
      description: 'Genera reporte en formato PDF',
      color: '#EF4444',
      format: 'pdf'
    },
    {
      id: 'whatsapp',
      icon: Share2,
      title: 'Compartir por WhatsApp',
      description: 'Envía resumen por WhatsApp',
      color: '#25D366',
      format: 'whatsapp'
    }
  ];

  return (
    <div className="export-menu-overlay" onClick={onClose}>
      <div className="export-menu" onClick={(e) => e.stopPropagation()}>
        <div className="export-header">
          <div>
            <h3>📥 Exportar Datos</h3>
            <p>Selecciona el formato de exportación</p>
          </div>
          <button onClick={onClose} className="close-button">
            <X size={20} />
          </button>
        </div>

        <div className="export-options">
          {exportOptions.map(option => {
            const Icon = option.icon;
            const isLoading = loading && exportType === option.format;
            
            return (
              <button
                key={option.id}
                className="export-option"
                onClick={() => handleExport(option.format)}
                disabled={loading}
                style={{ '--option-color': option.color }}
              >
                <div className="option-icon" style={{ backgroundColor: option.color }}>
                  {isLoading ? (
                    <div className="spinner-small" />
                  ) : (
                    <Icon size={24} color="white" />
                  )}
                </div>
                <div className="option-content">
                  <h4>{option.title}</h4>
                  <p>{option.description}</p>
                </div>
                <Download size={20} className="option-arrow" />
              </button>
            );
          })}
        </div>

        <div className="export-footer">
          <p>Los datos exportados incluirán todos los filtros aplicados actualmente</p>
        </div>
      </div>
    </div>
  );
};

export default ExportMenu;
