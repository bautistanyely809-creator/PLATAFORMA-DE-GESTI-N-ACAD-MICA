import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Bell,
  Menu,
  LogOut,
  ChevronRight,
  Home,
  ArrowRight
} from 'lucide-react';
import { useDebounce } from '../hooks/useDebounce';
import { ThemeToggle } from './ui/SharedUI';
import PerfilModal from './PerfilModal';

const TAB_TITLES = {
  dashboard: { section: 'Inicio', title: 'Panel Principal' },
  competencias: { section: 'Núcleo Académico', title: 'Competencias y RAPs' },
  evidencias: { section: 'Núcleo Académico', title: 'Gestión de Evidencias' },
  recuperaciones: { section: 'Núcleo Académico', title: 'Recuperaciones' },
  asistencia: { section: 'Núcleo Académico', title: 'Control de Asistencia' },
  usuarios: { section: 'Gestión Institucional', title: 'Directorio de Usuarios' },
  academico: { section: 'Gestión Institucional', title: 'Programas y Fichas' },
  reportes: { section: 'Analítica', title: 'Reportes PDF y Excel' },
  notificaciones: { section: 'Comunicaciones', title: 'Centro de Notificaciones' },
  ai: { section: 'Inteligencia Artificial', title: 'EDUNOVA AI' },
  calendario: { section: 'Ecosistema Campus', title: 'Calendario Académico' },
  perfil360: { section: 'Ecosistema Campus', title: 'Perfil Académico 360°' },
  alertas: { section: 'Ecosistema Campus', title: 'Alertas Tempranas' },
  aula_virtual: { section: 'Ecosistema Campus', title: 'Aula Virtual LMS' },
  ambientes: { section: 'Ecosistema Campus', title: 'Ambientes y Reservas' },
  solicitudes: { section: 'Ecosistema Campus', title: 'Trámites y Solicitudes' }
};

export default function Header({ user, activeTab = 'dashboard', onLogout, onToggleMobileSidebar, onNavigate, onUserUpdated }) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showPerfilModal, setShowPerfilModal] = useState(false);
  const [rawQuery, setRawQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  const debouncedQuery = useDebounce(rawQuery, 250);
  const breadcrumb = TAB_TITLES[activeTab] || { section: 'EDUNOVA', title: 'Módulo' };

  const catalog = [
    { title: 'Competencias y Resultados de Aprendizaje', type: 'Módulo M1', tab: 'competencias' },
    { title: 'Entregas y Calificación de Evidencias', type: 'Módulo M2', tab: 'evidencias' },
    { title: 'Planes de Recuperación y Mejoramiento', type: 'Módulo M3', tab: 'recuperaciones' },
    { title: 'Registro de Asistencia y Excusas', type: 'Módulo M4', tab: 'asistencia' },
    { title: 'Reportes SENA PDF y Exportación CSV', type: 'Módulo M5', tab: 'reportes' },
    { title: 'Asistente EDUNOVA AI (MySQL 8)', type: 'Módulo M7', tab: 'ai' },
    { title: 'Calendario Académico y Eventos', type: 'Agenda', tab: 'calendario' },
    { title: 'Ambientes de Formación y Reservas', type: 'Campus', tab: 'ambientes' },
    { title: 'Centro de Solicitudes Institucionales', type: 'Trámites', tab: 'solicitudes' },
    ...(user?.rol === 'ADMIN' || user?.rol === 'INSTRUCTOR' ? [
      { title: 'Directorio de Usuarios y Cuentas', type: 'Admin', tab: 'usuarios' },
      { title: 'Programas y Fichas de Formación', type: 'Admin', tab: 'academico' }
    ] : [])
  ];

  const filteredSuggestions = useMemo(() => {
    if (!debouncedQuery.trim()) return [];
    const q = debouncedQuery.toLowerCase();
    return catalog.filter(
      (item) => item.title.toLowerCase().includes(q) || item.type.toLowerCase().includes(q)
    ).slice(0, 5);
  }, [debouncedQuery, user?.rol]);

  useEffect(() => {
    const closeAll = () => setShowSuggestions(false);
    window.addEventListener('click', closeAll);
    return () => window.removeEventListener('click', closeAll);
  }, []);

  const initials = `${user?.nombre?.charAt(0) || 'U'}${user?.apellido?.charAt(0) || ''}`.toUpperCase();

  return (
    <>
      <header className="h-16 px-4 sm:px-6 bg-[var(--bg-navbar)] border-b border-[var(--border-color)] flex items-center justify-between gap-4 shrink-0 sticky top-0 z-30">
        {/* Izquierda: Menú móvil + Breadcrumbs */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onToggleMobileSidebar}
            className="lg:hidden p-2 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-secondary)] border border-[var(--border-color)]"
            aria-label="Abrir menú lateral"
          >
            <Menu size={18} />
          </button>

          <nav aria-label="Ruta de navegación" className="hidden md:flex items-center gap-1.5 text-xs font-medium min-w-0">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="text-[var(--text-secondary)] hover:text-[var(--color-primary)] flex items-center gap-1 transition-colors"
            >
              <Home size={13} />
              <span>EDUNOVA</span>
            </button>
            <ChevronRight size={13} className="text-[var(--text-disabled)] shrink-0" />
            <span className="text-[var(--text-secondary)] truncate">{breadcrumb.section}</span>
            <ChevronRight size={13} className="text-[var(--text-disabled)] shrink-0" />
            <span className="font-semibold text-[var(--text-primary)] truncate">{breadcrumb.title}</span>
          </nav>
        </div>

        {/* Centro: Buscador Global */}
        <div className="flex-1 max-w-md relative" onClick={(e) => e.stopPropagation()}>
          <div className="relative">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
            <input
              type="search"
              value={rawQuery}
              onChange={(e) => {
                setRawQuery(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              placeholder="Buscar módulos, evidencias, reportes..."
              aria-label="Buscador global"
              className="w-full pl-10 pr-4 h-9 rounded-xl bg-[var(--bg-surface-secondary)] border border-[var(--border-secondary)] text-xs sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-disabled)] focus:outline-none focus:border-[var(--color-primary)] transition-colors"
            />
          </div>

          {showSuggestions && filteredSuggestions.length > 0 && (
            <div className="absolute left-0 right-0 mt-2 edunova-card bg-[var(--bg-surface-elevated)] shadow-elevated overflow-hidden z-50">
              {filteredSuggestions.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    onNavigate(item.tab);
                    setRawQuery('');
                    setShowSuggestions(false);
                  }}
                  className="w-full px-4 py-2.5 flex items-center justify-between text-left hover:bg-[var(--bg-surface-secondary)] border-b last:border-b-0 border-[var(--border-secondary)] transition-colors"
                >
                  <div>
                    <p className="text-xs font-semibold text-[var(--text-primary)]">{item.title}</p>
                    <p className="text-[11px] text-[var(--text-secondary)]">{item.type}</p>
                  </div>
                  <ArrowRight size={14} className="text-[var(--color-primary)]" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Derecha: Selector Tema, Notificaciones, Perfil y Salir */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <ThemeToggle />

          <div className="relative">
            <button
              type="button"
              onClick={() => setShowNotifications(!showNotifications)}
              aria-label="Centro de notificaciones"
              className="relative p-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--color-primary)] hover:border-[var(--color-primary)] transition-colors"
            >
              <Bell size={17} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[var(--color-turquoise)]" />
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-72 sm:w-80 edunova-card bg-[var(--bg-surface-elevated)] shadow-elevated p-4 z-50 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                    Notificaciones
                  </h4>
                  <button
                    type="button"
                    onClick={() => {
                      setShowNotifications(false);
                      onNavigate('notificaciones');
                    }}
                    className="text-xs font-semibold text-[var(--color-primary)] hover:underline"
                  >
                    Ver todas
                  </button>
                </div>
                <p className="text-xs text-[var(--text-secondary)]">
                  Consulta tus alertas académicas, entregas calificadas y avisos institucionales en tiempo real.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setShowNotifications(false);
                    onNavigate('notificaciones');
                  }}
                  className="w-full edunova-btn-primary text-xs h-9"
                >
                  Abrir Centro de Notificaciones
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowPerfilModal(true)}
            className="flex items-center gap-2.5 pl-1.5 pr-2.5 py-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] hover:border-[var(--color-primary)] transition-colors"
            title="Mi Perfil"
          >
            <div className="w-7 h-7 rounded-lg bg-[#4056A1] text-white dark:bg-[#8F9FE8] dark:text-[#171923] text-xs font-bold flex items-center justify-center">
              {initials}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-semibold text-[var(--text-primary)] leading-tight max-w-[110px] truncate">
                {user?.nombre}
              </p>
              <p className="text-[10px] font-medium text-[var(--text-secondary)] leading-tight">
                {user?.rol}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={onLogout}
            title="Cerrar sesión"
            aria-label="Cerrar sesión"
            className="hidden sm:inline-flex p-2 rounded-lg border border-[var(--border-color)] text-[#D95B63] hover:bg-[#FCE8E9] dark:hover:bg-[#482B33] transition-colors"
          >
            <LogOut size={16} />
          </button>
        </div>
      </header>

      {showPerfilModal && (
        <PerfilModal
          user={user}
          onClose={() => setShowPerfilModal(false)}
          onUserUpdated={onUserUpdated}
        />
      )}
    </>
  );
}
