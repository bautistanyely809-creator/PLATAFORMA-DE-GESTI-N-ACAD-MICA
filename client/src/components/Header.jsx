import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Bell,
  Menu,
  LogOut,
  Clock,
  BookOpen,
  Sun,
  Moon,
  ChevronRight,
  Home
} from 'lucide-react';
import { useDebounce } from '../hooks/useDebounce';
import { ThemeToggle } from './ui/SharedUI';
import PerfilModal from './PerfilModal';
import { RoleAvatar, RoleBadge } from './RoleBadge';
import { api } from '../services/api';
import { useTheme } from '../context/ThemeContext';

const TAB_BREADCRUMBS = {
  dashboard: { group: 'Núcleo Académico', label: 'Panel de Control' },
  competencias: { group: 'Núcleo Académico', label: 'Competencias y RAPs' },
  evidencias: { group: 'Núcleo Académico', label: 'Gestión de Evidencias' },
  recuperaciones: { group: 'Núcleo Académico', label: 'Recuperaciones' },
  asistencia: { group: 'Núcleo Académico', label: 'Control de Asistencia' },
  usuarios: { group: 'Gestión Institucional', label: 'Directorio de Usuarios' },
  academico: { group: 'Gestión Institucional', label: 'Estructura Curricular' },
  reportes: { group: 'Analítica y Comunicaciones', label: 'Reportes PDF y Excel' },
  notificaciones: { group: 'Analítica y Comunicaciones', label: 'Notificaciones' },
  ai: { group: 'Inteligencia Artificial', label: 'EDUNOVA AI' },
  calendario: { group: 'Módulos de Expansión', label: 'Calendario Académico' },
  perfil360: { group: 'Módulos de Expansión', label: 'Perfil Académico 360°' },
  alertas: { group: 'Módulos de Expansión', label: 'Alertas Tempranas' },
  aula_virtual: { group: 'Módulos de Expansión', label: 'Aula Virtual LMS' },
  ambientes: { group: 'Módulos de Expansión', label: 'Gestión de Ambientes' },
  solicitudes: { group: 'Módulos de Expansión', label: 'Centro de Solicitudes' },
};

export default function Header({ user, activeTab = 'dashboard', onLogout, onToggleMobileSidebar, onNavigate, onUserUpdated }) {
  const { theme, toggleTheme } = useTheme();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showPerfilModal, setShowPerfilModal] = useState(false);
  const [rawQuery, setRawQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [totalNoLeidas, setTotalNoLeidas] = useState(0);

  const crumb = TAB_BREADCRUMBS[activeTab] || TAB_BREADCRUMBS.dashboard;

  const cargarNotificaciones = async () => {
    try {
      if (!user?.id_usuario) return;
      const res = await api.notificaciones.get(user.id_usuario);
      setNotifications(res.notificaciones || []);
      setTotalNoLeidas(res.totalNoLeidas || 0);
    } catch (_) {}
  };

  useEffect(() => {
    cargarNotificaciones();
    const timer = setInterval(cargarNotificaciones, 25000);
    const handler = () => cargarNotificaciones();
    window.addEventListener('edunova:notifications_updated', handler);
    return () => {
      clearInterval(timer);
      window.removeEventListener('edunova:notifications_updated', handler);
    };
  }, [user?.id_usuario]);

  const resolverTabDestino = (enlace, categoria) => {
    if (enlace && enlace.includes('tab=')) {
      const m = enlace.match(/tab=([a-zA-Z0-9_-]+)/);
      if (m) return m[1];
    }
    const map = {
      EVIDENCIA: 'evidencias',
      CALIFICACION: 'evidencias',
      RECUPERACION: 'recuperaciones',
      REPORTE: 'perfil360',
      ALERTA: 'alertas',
      ASISTENCIA: 'asistencia',
      CALENDARIO: 'calendario',
      AULA_VIRTUAL: 'aula_virtual',
      AMBIENTE: 'ambientes',
      SOLICITUD: 'solicitudes'
    };
    return map[categoria] || 'notificaciones';
  };

  const handleClickNotificacion = async (item) => {
    try {
      if (!item.leida) {
        await api.notificaciones.marcarLeida(item.id_notificacion);
        setNotifications(prev => prev.map(n => n.id_notificacion === item.id_notificacion ? { ...n, leida: true } : n));
        setTotalNoLeidas(prev => Math.max(0, prev - 1));
      }
    } catch (_) {}
    setShowNotifications(false);
    const tab = resolverTabDestino(item.enlace, item.categoria);
    if (onNavigate) onNavigate(tab);
  };

  const debouncedQuery = useDebounce(rawQuery, 250);

  const catalog = [
    { title: 'Competencias y Resultados de Aprendizaje', type: 'Módulo', tab: 'competencias' },
    { title: 'Gestión de Evidencias y Entregas', type: 'Módulo', tab: 'evidencias' },
    { title: 'Planes de Recuperación y Mejoramiento', type: 'Módulo', tab: 'recuperaciones' },
    { title: 'Control de Asistencia', type: 'Módulo', tab: 'asistencia' },
    { title: 'Calendario Académico', type: 'Agenda', tab: 'calendario' },
    { title: 'Perfil Académico 360°', type: 'Expediente', tab: 'perfil360' },
    { title: 'Alertas Tempranas', type: 'Seguimiento', tab: 'alertas' },
    { title: 'Reportes PDF y Excel', type: 'Informes', tab: 'reportes' },
    { title: 'EDUNOVA AI Asistente', type: 'IA', tab: 'ai' },
    { title: 'Centro de Solicitudes', type: 'Trámites', tab: 'solicitudes' },
    ...(user?.rol === 'ADMIN' ? [
      { title: 'Directorio de Usuarios', type: 'Admin', tab: 'usuarios' },
      { title: 'Estructura Curricular y Fichas', type: 'Admin', tab: 'academico' }
    ] : [])
  ];

  const filteredSuggestions = useMemo(() => {
    if (!debouncedQuery.trim()) return [];
    const q = debouncedQuery.toLowerCase();
    return catalog.filter(item => item.title.toLowerCase().includes(q) || item.type.toLowerCase().includes(q)).slice(0, 5);
  }, [debouncedQuery, user?.rol]);

  return (
    <header className="h-16 px-4 sm:px-6 bg-[var(--bg-nav)] border-b border-[var(--border-subtle)] flex items-center justify-between gap-4 shrink-0 sticky top-0 z-30">
      {/* Izquierda: Menú móvil + Breadcrumbs */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onToggleMobileSidebar}
          className="lg:hidden p-2 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] border border-[var(--border-subtle)]"
          title="Abrir menú"
          aria-label="Abrir menú lateral"
        >
          <Menu size={18} />
        </button>

        <nav aria-label="Breadcrumb" className="hidden sm:flex items-center gap-1.5 text-xs text-[var(--text-secondary)] truncate">
          <button
            onClick={() => onNavigate && onNavigate('dashboard')}
            className="hover:text-[var(--brand-primary)] flex items-center gap-1 transition-colors"
          >
            <Home size={13} />
            <span className="font-medium">EDUNOVA</span>
          </button>
          <ChevronRight size={13} className="opacity-50 shrink-0" />
          <span className="hidden md:inline truncate">{crumb.group}</span>
          <ChevronRight size={13} className="hidden md:inline opacity-50 shrink-0" />
          <span className="font-semibold text-[var(--text-primary)] truncate">{crumb.label}</span>
        </nav>
      </div>

      {/* Centro: Buscador Global */}
      <div className="flex-1 max-w-md relative">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
        <input
          type="text"
          value={rawQuery}
          onChange={(e) => {
            setRawQuery(e.target.value);
            setShowSuggestions(true);
          }}
          onFocus={() => setShowSuggestions(true)}
          onBlur={() => setTimeout(() => setShowSuggestions(false), 180)}
          placeholder="Buscar módulos, evidencias, reportes..."
          aria-label="Buscador global"
          className="w-full pl-9 pr-4 py-1.5 bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-[var(--brand-primary)] transition-colors"
        />

        {showSuggestions && filteredSuggestions.length > 0 && (
          <div className="absolute left-0 right-0 top-full mt-1.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-1.5 shadow-modal z-50">
            <div className="text-[10px] font-semibold text-[var(--text-secondary)] px-2.5 py-1 uppercase tracking-wider">
              Accesos Rápidos ({filteredSuggestions.length})
            </div>
            {filteredSuggestions.map((item, idx) => (
              <button
                key={idx}
                onMouseDown={() => {
                  setShowSuggestions(false);
                  setRawQuery('');
                  if (onNavigate) onNavigate(item.tab);
                }}
                className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-[var(--bg-hover)] text-left text-xs transition-colors"
              >
                <div className="flex items-center gap-2">
                  <BookOpen size={14} className="text-[var(--brand-primary)]" />
                  <span className="text-[var(--text-primary)] font-medium">{item.title}</span>
                </div>
                <span className="text-[10px] font-medium text-[var(--text-secondary)] bg-[var(--bg-surface-2)] px-2 py-0.5 rounded-md border border-[var(--border-subtle)]">
                  {item.type}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Derecha: Tema, Notificaciones y Perfil */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Selector de Tema Claro / Oscuro */}
        <button
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
          aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
          className="p-2 rounded-lg bg-[var(--bg-surface-2)] hover:bg-[var(--bg-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-subtle)] transition-colors"
        >
          {theme === 'dark' ? <Sun size={16} className="text-amber-400" /> : <Moon size={16} className="text-slate-700" />}
        </button>

        {/* Campana de Notificaciones */}
        <div className="relative">
          <button
            onClick={() => { setShowNotifications(!showNotifications); cargarNotificaciones(); }}
            title="Centro de notificaciones"
            aria-label="Centro de notificaciones"
            className="p-2 rounded-lg bg-[var(--bg-surface-2)] hover:bg-[var(--bg-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-subtle)] transition-colors relative"
          >
            <Bell size={16} />
            {totalNoLeidas > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--brand-primary)] text-[var(--brand-on-primary)] text-[10px] font-bold flex items-center justify-center shadow-sm">
                {totalNoLeidas > 9 ? '9+' : totalNoLeidas}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl shadow-modal p-3 space-y-2.5 z-50">
              <div className="flex items-center justify-between pb-2 border-b border-[var(--border-subtle)]">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-[var(--text-primary)]">
                    Notificaciones
                  </span>
                  <span className="text-[10px] font-semibold bg-[var(--brand-light)] text-[var(--brand-primary)] px-2 py-0.5 rounded-full">
                    {totalNoLeidas} nuevas
                  </span>
                </div>
                <button
                  onClick={() => setShowNotifications(false)}
                  className="text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  Abrir Centro de Notificaciones
                </button>
              </div>
            )}
          </div>

              <div className="space-y-1.5 max-h-72 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="text-xs text-[var(--text-secondary)] py-6 text-center">
                    No tienes notificaciones recientes.
                  </p>
                ) : notifications.slice(0, 8).map((item) => (
                  <button
                    key={item.id_notificacion}
                    onClick={() => handleClickNotificacion(item)}
                    className={`w-full text-left p-2.5 bg-[var(--bg-surface-2)] hover:bg-[var(--bg-hover)] rounded-lg border border-[var(--border-subtle)] space-y-1 transition-colors ${!item.leida ? 'border-l-4 border-l-[var(--brand-primary)]' : 'opacity-75'}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--text-primary)] truncate">
                        {item.titulo}
                      </span>
                      <span className="text-[10px] text-[var(--text-secondary)] flex items-center gap-1 shrink-0">
                        <Clock size={10} />
                        {new Date(item.fecha_creacion).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] leading-snug line-clamp-2">
                      {item.mensaje}
                    </p>
                  </button>
                ))}
              </div>

              <button
                onClick={() => { setShowNotifications(false); onNavigate && onNavigate('notificaciones'); }}
                className="w-full py-2 bg-[var(--brand-light)] hover:opacity-90 text-[var(--brand-primary)] rounded-lg text-xs font-semibold text-center transition-opacity"
              >
                Ver todas las notificaciones →
              </button>
            </div>
          )}
        </div>

        {/* Perfil de Usuario */}
        <div className="flex items-center gap-2 pl-2 border-l border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={() => setShowPerfilModal(true)}
            title="Configuración de perfil"
            className="flex items-center gap-2.5 hover:opacity-90 transition-opacity"
          >
            <RoleAvatar rol={user?.rol} size="sm" />
            <div className="hidden lg:block text-left">
              <p className="text-xs font-semibold text-[var(--text-primary)] leading-tight truncate max-w-[130px]">
                {user?.nombre} {user?.apellido}
              </p>
              <RoleBadge rol={user?.rol} className="mt-0.5 !py-0 !px-1.5 !text-[10px]" />
            </div>
          </button>

          <button
            type="button"
            onClick={onLogout}
            title="Cerrar sesión"
            aria-label="Cerrar sesión"
            className="hidden sm:flex p-2 rounded-lg text-[var(--text-secondary)] hover:text-red-500 hover:bg-red-500/10 transition-colors"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>

      {showPerfilModal && (
        <PerfilModal
          user={user}
          onClose={() => setShowPerfilModal(false)}
          onUserUpdated={onUserUpdated}
        />
      )}
    </header>
  );
}
