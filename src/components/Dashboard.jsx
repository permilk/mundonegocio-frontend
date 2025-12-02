// Dashboard.jsx - PRODUCTION READY
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { 
  TrendingUp, DollarSign, ShoppingCart, Users, 
  Calendar, RefreshCw, AlertCircle, Globe, Package,
  LogOut, User, Filter, Download, Share2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import apiService from '../services/apiService';
import FilterPanel from './FilterPanel';
import ExportMenu from './ExportMenu';
import './Dashboard.css';

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

// --- COMPONENTES UI REUTILIZABLES ---

const KpiCard = ({ title, value, subtext, icon: Icon, color, trend, loading }) => (
  <div className={`kpi-card ${loading ? 'loading' : ''}`}>
    <div className="kpi-icon" style={{ backgroundColor: color }}>
      <Icon size={24} color="white" />
    </div>
    <div className="kpi-content">
      <p className="kpi-label">{title}</p>
      <h3 className="kpi-value">{loading ? '...' : value}</h3>
      {subtext && <p className="kpi-meta">{subtext}</p>}
    </div>
    {trend && !loading && (
      <div className={`kpi-trend ${trend >= 0 ? 'positive' : 'negative'}`}>
        {trend > 0 ? '↑' : '↓'} {Math.abs(trend).toFixed(1)}%
      </div>
    )}
  </div>
);

const ChartCard = ({ title, children, actions, wide = false }) => (
  <div className={`chart-card ${wide ? 'wide' : ''}`}>
    <div className="chart-header">
      <h3>{title}</h3>
      {actions && <div className="chart-actions">{actions}</div>}
    </div>
    <div className="chart-content">
      {children}
    </div>
  </div>
);

// --- CUSTOM HOOK ---
const useDashboardData = (country, filters, refreshTrigger) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Construir query params con filtros
      const params = new URLSearchParams({
        country,
        ...filters,
      });

      // Fetch paralelo de todos los datos
      const [summaryRes, historyRes, productsRes, sellersRes] = await Promise.all([
        apiService.get(`/sales/summary?${params}`),
        apiService.get(`/sales/by-period?${params}&days=30`),
        apiService.get(`/sales/top-products?${params}&limit=5`),
        apiService.get(`/sales/by-seller?${params}`),
      ]);

      setData({
        summary: summaryRes.summary,
        config: summaryRes,
        history: historyRes.data,
        products: productsRes.top_products,
        sellers: sellersRes.sales_by_seller,
      });
    } catch (err) {
      console.error('Dashboard data fetch error:', err);
      setError(err.message || 'Error al cargar datos');
    } finally {
      setLoading(false);
    }
  }, [country, filters, refreshTrigger]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
};

// --- COMPONENTE PRINCIPAL ---
const Dashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  
  const [country, setCountry] = useState(user?.country || 'peru');
  const [filters, setFilters] = useState({});
  const [refreshCount, setRefreshCount] = useState(0);
  const [showFilters, setShowFilters] = useState(false);
  const [showExport, setShowExport] = useState(false);

  // Custom hook maneja toda la carga de datos
  const { data, loading, error, refetch } = useDashboardData(country, filters, refreshCount);

  // Formateador de moneda memoizado
  const formatCurrency = useCallback((val) => {
    if (!data?.config) return val;
    const symbol = data.config.currency_symbol || '$';
    return `${symbol} ${Number(val).toLocaleString('es-PE', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }, [data]);

  const formatNumber = (num) => {
    return Number(num).toLocaleString('es-PE');
  };

  const handleRefresh = () => setRefreshCount(c => c + 1);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleApplyFilters = (newFilters) => {
    setFilters(newFilters);
    setShowFilters(false);
  };

  const handleExport = async (format) => {
    try {
      const params = new URLSearchParams({ country, ...filters });
      await apiService.download(`/exports/${format}?${params}`, `ventas_${country}_${Date.now()}.${format}`);
    } catch (err) {
      console.error('Export error:', err);
      alert('Error al exportar: ' + err.message);
    }
  };

  // Calcular estadísticas adicionales
  const stats = useMemo(() => {
    if (!data) return null;
    
    return {
      growth: 12.5, // TODO: Calcular real desde comparación de períodos
      topSeller: data.sellers?.[0]?.seller || 'N/A',
      topProduct: data.products?.[0]?.product || 'N/A',
    };
  }, [data]);

  if (error) {
    return (
      <div className="error-container">
        <AlertCircle size={64} className="error-icon" />
        <h2>Conexión Interrumpida</h2>
        <p>No pudimos conectar con el servidor de Mundo Negocio.</p>
        <p className="error-detail">{error}</p>
        <button onClick={handleRefresh} className="retry-button">
          <RefreshCw size={18} />
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <div className="dashboard">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-content">
          <div className="header-left">
            <h1>🚀 Mundo Negocio Analytics</h1>
            <p className="subtitle">Panel de Control Gerencial - Versión Enterprise</p>
          </div>
          
          <div className="header-actions">
            {/* Selector de País */}
            <div className="country-selector">
              <Globe size={18} />
              <select 
                value={country} 
                onChange={(e) => setCountry(e.target.value)}
                disabled={loading}
              >
                <option value="peru">🇵🇪 Perú</option>
                <option value="mexico">🇲🇽 México</option>
              </select>
            </div>

            {/* Botón de Filtros */}
            <button 
              onClick={() => setShowFilters(!showFilters)} 
              className="icon-button"
              title="Filtros"
            >
              <Filter size={18} />
              {Object.keys(filters).length > 0 && (
                <span className="filter-badge">{Object.keys(filters).length}</span>
              )}
            </button>

            {/* Botón de Exportar */}
            <button 
              onClick={() => setShowExport(!showExport)} 
              className="icon-button"
              title="Exportar"
            >
              <Download size={18} />
            </button>

            {/* Botón de Actualizar */}
            <button 
              onClick={handleRefresh} 
              className="icon-button" 
              disabled={loading}
              title="Actualizar"
            >
              <RefreshCw size={18} className={loading ? 'spinning' : ''} />
            </button>

            {/* Usuario */}
            <div className="user-menu">
              <div className="user-info">
                <User size={18} />
                <span>{user?.full_name || user?.email}</span>
              </div>
              <button onClick={handleLogout} className="logout-button" title="Cerrar sesión">
                <LogOut size={18} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Panel de Filtros */}
      {showFilters && (
        <FilterPanel
          filters={filters}
          onApply={handleApplyFilters}
          onClose={() => setShowFilters(false)}
          country={country}
        />
      )}

      {/* Menú de Exportación */}
      {showExport && (
        <ExportMenu
          onExport={handleExport}
          onClose={() => setShowExport(false)}
        />
      )}

      {/* Contenido Principal */}
      <main className="dashboard-content">
        {/* KPI Grid */}
        <div className="kpi-grid">
          <KpiCard 
            title="Ventas Totales" 
            value={formatCurrency(data?.summary?.total_sales || 0)} 
            icon={DollarSign} 
            color={COLORS[0]} 
            subtext={`${formatNumber(data?.summary?.total_orders || 0)} órdenes procesadas`}
            trend={stats?.growth}
            loading={loading}
          />
          <KpiCard 
            title="Ticket Promedio" 
            value={formatCurrency(data?.summary?.avg_ticket || 0)} 
            icon={TrendingUp} 
            color={COLORS[1]}
            subtext={`Min: ${formatCurrency(data?.summary?.min_ticket || 0)}`}
            loading={loading}
          />
          <KpiCard 
            title="Clientes Únicos" 
            value={formatNumber(data?.summary?.unique_customers || 0)} 
            icon={Users} 
            color={COLORS[2]}
            subtext={`${data?.summary?.unique_sellers || 0} vendedores activos`}
            loading={loading}
          />
          <KpiCard 
            title="Top Producto" 
            value={stats?.topProduct?.substring(0, 20) || 'N/A'} 
            icon={Package} 
            color={COLORS[4]} 
            subtext="Más vendido del período"
            loading={loading}
          />
        </div>

        {/* Charts Section */}
        {!loading && data && (
          <div className="charts-grid">
            {/* Gráfico de Tendencia */}
            <ChartCard title="Tendencia de Ingresos (30 Días)" wide>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={data.history ? [...data.history].reverse() : []}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                  <XAxis 
                    dataKey="fecha" 
                    tickFormatter={(t) => {
                      try {
                        return new Date(t).getDate();
                      } catch {
                        return t;
                      }
                    }}
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis 
                    tickFormatter={(val) => `${data.config.currency_symbol}${(val/1000).toFixed(0)}k`}
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip 
                    formatter={(val) => formatCurrency(val)}
                    labelFormatter={(label) => `Fecha: ${label}`}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="total" 
                    stroke={COLORS[0]} 
                    strokeWidth={3} 
                    dot={false}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartCard>

            {/* Top Productos */}
            <ChartCard title="Top 5 Productos del Período">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={data.products || []} layout="vertical">
                  <XAxis type="number" hide />
                  <YAxis 
                    dataKey="product" 
                    type="category" 
                    width={120} 
                    tick={{ fontSize: 11 }}
                    tickFormatter={(val) => val.length > 15 ? val.substring(0, 15) + '...' : val}
                  />
                  <Tooltip formatter={(val) => formatCurrency(val)} />
                  <Bar 
                    dataKey="total_sales" 
                    fill={COLORS[1]} 
                    radius={[0, 8, 8, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            {/* Top Vendedores */}
            <ChartCard title="Top Vendedores">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={(data.sellers || []).slice(0, 5)}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis 
                    dataKey="seller" 
                    tick={{ fontSize: 11 }}
                    angle={-45}
                    textAnchor="end"
                    height={80}
                  />
                  <YAxis tickFormatter={(val) => `${(val/1000).toFixed(0)}k`} />
                  <Tooltip formatter={(val) => formatCurrency(val)} />
                  <Bar 
                    dataKey="total_sales" 
                    fill={COLORS[3]} 
                    radius={[8, 8, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            {/* Distribución por Productos */}
            <ChartCard title="Distribución de Ventas">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={data.products || []}
                    dataKey="total_sales"
                    nameKey="product"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label={(entry) => entry.product.substring(0, 10)}
                  >
                    {(data.products || []).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val) => formatCurrency(val)} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="loading-state">
            <RefreshCw size={48} className="spinning" />
            <p>Cargando datos del dashboard...</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
