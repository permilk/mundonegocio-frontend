// components/FilterPanel.jsx
import React, { useState, useEffect } from 'react';
import { X, Calendar, Users, DollarSign, Package } from 'lucide-react';
import apiService from '../services/apiService';
import './FilterPanel.css';

const FilterPanel = ({ filters, onApply, onClose, country }) => {
  const [localFilters, setLocalFilters] = useState(filters);
  const [filterOptions, setFilterOptions] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFilterOptions();
  }, [country]);

  const loadFilterOptions = async () => {
    try {
      const options = await apiService.get(`/api/filters/options?country=${country}`);
      setFilterOptions(options);
    } catch (error) {
      console.error('Error loading filter options:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setLocalFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleApply = () => {
    onApply(localFilters);
  };

  const handleClear = () => {
    setLocalFilters({});
    onApply({});
  };

  const handleQuickDate = (days) => {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - days);
    
    setLocalFilters(prev => ({
      ...prev,
      start_date: start.toISOString().split('T')[0],
      end_date: end.toISOString().split('T')[0]
    }));
  };

  if (loading) {
    return (
      <div className="filter-panel">
        <div className="filter-header">
          <h3>Cargando filtros...</h3>
          <button onClick={onClose} className="close-button">
            <X size={20} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="filter-panel-overlay" onClick={onClose}>
      <div className="filter-panel" onClick={(e) => e.stopPropagation()}>
        <div className="filter-header">
          <h3>🔍 Filtros Avanzados</h3>
          <button onClick={onClose} className="close-button">
            <X size={20} />
          </button>
        </div>

        <div className="filter-content">
          {/* Filtro de Fechas */}
          <div className="filter-section">
            <label>
              <Calendar size={18} />
              <span>Rango de Fechas</span>
            </label>
            
            <div className="date-inputs">
              <input
                type="date"
                value={localFilters.start_date || ''}
                onChange={(e) => handleChange('start_date', e.target.value)}
                max={new Date().toISOString().split('T')[0]}
              />
              <span>hasta</span>
              <input
                type="date"
                value={localFilters.end_date || ''}
                onChange={(e) => handleChange('end_date', e.target.value)}
                max={new Date().toISOString().split('T')[0]}
              />
            </div>

            <div className="quick-dates">
              <button onClick={() => handleQuickDate(7)}>Última semana</button>
              <button onClick={() => handleQuickDate(30)}>Último mes</button>
              <button onClick={() => handleQuickDate(90)}>Últimos 3 meses</button>
            </div>
          </div>

          {/* Filtro de Vendedores */}
          {filterOptions?.vendedores && (
            <div className="filter-section">
              <label>
                <Users size={18} />
                <span>Vendedor</span>
              </label>
              <select
                value={localFilters.sellers || ''}
                onChange={(e) => handleChange('sellers', e.target.value)}
              >
                <option value="">Todos los vendedores</option>
                {filterOptions.vendedores.map(seller => (
                  <option key={seller} value={seller}>{seller}</option>
                ))}
              </select>
            </div>
          )}

          {/* Filtro de Canales */}
          {filterOptions?.canales && (
            <div className="filter-section">
              <label>
                <Package size={18} />
                <span>Canal de Venta</span>
              </label>
              <select
                value={localFilters.canales || ''}
                onChange={(e) => handleChange('canales', e.target.value)}
              >
                <option value="">Todos los canales</option>
                {filterOptions.canales.map(canal => (
                  <option key={canal} value={canal}>{canal}</option>
                ))}
              </select>
            </div>
          )}

          {/* Filtro de Monto */}
          <div className="filter-section">
            <label>
              <DollarSign size={18} />
              <span>Rango de Monto</span>
            </label>
            <div className="amount-inputs">
              <input
                type="number"
                placeholder="Mínimo"
                value={localFilters.monto_min || ''}
                onChange={(e) => handleChange('monto_min', e.target.value)}
                min="0"
              />
              <span>-</span>
              <input
                type="number"
                placeholder="Máximo"
                value={localFilters.monto_max || ''}
                onChange={(e) => handleChange('monto_max', e.target.value)}
                min="0"
              />
            </div>
          </div>

          {/* Filtro de Producto */}
          <div className="filter-section">
            <label>
              <Package size={18} />
              <span>Buscar Producto</span>
            </label>
            <input
              type="text"
              placeholder="Nombre del producto..."
              value={localFilters.producto || ''}
              onChange={(e) => handleChange('producto', e.target.value)}
            />
          </div>
        </div>

        <div className="filter-actions">
          <button onClick={handleClear} className="clear-button">
            Limpiar Filtros
          </button>
          <button onClick={handleApply} className="apply-button">
            Aplicar Filtros
          </button>
        </div>
      </div>
    </div>
  );
};

export default FilterPanel;
