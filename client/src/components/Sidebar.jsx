import React, { useState } from 'react';
import {
  LayoutDashboard,
  BookOpen,
  ClipboardList,
  CalendarCheck,
  BarChart3,
  Sparkles,
  Users,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  LogOut,
  User,
  Award,
  RotateCcw,
  Bell,
  Calendar,
  UserCheck,
  AlertTriangle,
  Building2,
  FileText,
  Layers,
  GraduationCap,
  Settings
} from 'lucide-react';

export default function Sidebar({
  activeTab,
  setActiveTab,
  user,
  onLogout,
  isMobileOpen,
  setIsMobileOpen,
  onOpenPerfil
}) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [openGroups, setOpenGroups] = useState({
    'Núcleo Académico': true,
    'Gestión Institucional': true,
    'Analítica y Comunicaciones': true,
    'Inteligencia Artificial': true,
    'Ecosistema Campus': true
  });

  const initials = `${user?.nombre?.charAt(0) || 'U'}${user?.apellido?.charAt(0) || ''}`.toUpperCase();

  const navItems = [
    {
      group: 'Núcleo Académico',
      items: [
        { id: 'dashboard', label: 'Panel Principal', icon: LayoutDashboard },
        { id: 'competencias', label: 'Competencias y RAPs', icon: Award },
        { id: 'evidencias', label: 'Gestión de Evidencias', icon: ClipboardList },
        { id: 'recuperaciones', label: 'Recuperaciones', icon: RotateCcw },
        { id: 'asistencia', label: 'Control de Asistencia', icon: CalendarCheck },
      ]
    },
    ...(user?.rol === 'ADMIN' || user?.rol === 'INSTRUCTOR' ? [{
      group: 'Gestión Institucional',
      items: [
        { id: 'usuarios', label: 'Directorio de Usuarios', icon: Users },
        { id: 'academico', label: 'Programas y Fichas', icon: Layers }
      ]
    }] : []),
    {
      group: 'Analítica y Comunicaciones',
      items: [
        { id: 'reportes', label: 'Reportes PDF y Excel', icon: BarChart3 },
        { id: 'notificaciones', label: 'Centro de Notificaciones', icon: Bell },
      ]
    },
    {
      group: 'Inteligencia Artificial',
      items: [
        { id: 'ai', label: 'EDUNOVA AI', icon: Sparkles, badge: 'LIVE' },
      ]
    },
    {
      group: 'Ecosistema Campus',
      items: [
        { id: 'calendario', label: 'Calendario Académico', icon: Calendar },
        { id: 'perfil360', label: 'Perfil Académico 360°', icon: UserCheck },
        { id: 'alertas', label: 'Alertas Tempranas', icon: AlertTriangle },
        { id: 'aula_virtual', label: 'Aula Virtual LMS', icon: BookOpen },
        { id: 'ambientes', label: 'Ambientes y Reservas', icon: Building2 },
        { id: 'solicitudes', label: 'Trámites y Solicitudes', icon: FileText },
      ]
    }
  ];

  const toggleGroup = (group) => {
    setOpenGroups((prev) => ({ ...prev, [group]: !prev[group] }));
  };

  const handleNavClick = (id) => {
    setActiveTab(id);
    if (setIsMobileOpen) setIsMobileOpen(false);
  };

  return (
    <>
      {isMobileOpen && (
        <div
          onClick={() => setIsMobileOpen(false)}
          className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden backdrop-blur-sm"
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Navegación principal"
        className={`
          fixed lg:static top-0 bottom-0 left-0 z-50
          bg-[var(--bg-surface)] border-r border-[var(--border-color)]
          flex flex-col justify-between transition-all duration-200 ease-in-out
          ${isCollapsed ? 'w-[76px]' : 'w-68 sm:w-72'}
          ${isMobileOpen ? 'translate-x-0 shadow-elevated' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* Cabecera / Marca */}
        <div className="h-16 px-4 border-b border-[var(--border-color)] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-9 h-9 rounded-xl bg-[#2563EB] text-white flex items-center justify-center shrink-0 shadow-sm">
              <GraduationCap size={20} />
            </div>
            {!isCollapsed && (
              <div className="truncate">
                <span className="font-display text-sm font-bold tracking-tight text-[var(--text-primary)] block truncate">
                  EDUNOVA
                </span>
                <span className="text-[11px] font-medium text-[var(--text-secondary)] block truncate">
                  Gestión Académica · SENA
                </span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden lg:flex p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-secondary)] border border-transparent hover:border-[var(--border-color)] transition-colors"
            title={isCollapsed ? 'Expandir menú' : 'Contraer menú'}
            aria-label={isCollapsed ? 'Expandir barra lateral' : 'Contraer barra lateral'}
          >
            {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>

        {/* Navegación por categorías */}
        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-4">
          {navItems.map((section) => {
            const isOpen = openGroups[section.group] !== false;
            return (
              <div key={section.group} className="space-y-1">
                {!isCollapsed && (
                  <button
                    type="button"
                    onClick={() => toggleGroup(section.group)}
                    className="w-full flex items-center justify-between px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                  >
                    <span>{section.group}</span>
                    {isOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                  </button>
                )}

                {(isCollapsed || isOpen) && (
                  <div className="space-y-0.5">
                    {section.items.map((item) => {
                      const Icon = item.icon;
                      const isActive = activeTab === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleNavClick(item.id)}
                          title={isCollapsed ? item.label : undefined}
                          className={`
                            w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all relative
                            ${isCollapsed ? 'justify-center px-0' : ''}
                            ${isActive
                              ? 'bg-[#DBEAFE] text-[#2563EB] dark:bg-blue-500/15 dark:text-[#60A5FA] font-semibold'
                              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-secondary)]'
                            }
                          `}
                        >
                          {isActive && !isCollapsed && (
                            <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#2563EB] dark:bg-[#60A5FA]" />
                          )}
                          <Icon size={18} className="shrink-0" />
                          {!isCollapsed && (
                            <span className="truncate flex-1 text-left">{item.label}</span>
                          )}
                          {!isCollapsed && item.badge && (
                            <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-md bg-blue-600 text-white">
                              {item.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Perfil en la parte inferior */}
        <div className="p-3 border-t border-[var(--border-color)] bg-[var(--bg-surface-secondary)]/60 space-y-2 shrink-0">
          <div className={`flex items-center gap-3 ${isCollapsed ? 'justify-center' : ''}`}>
            <div className="w-9 h-9 rounded-full bg-[#DBEAFE] dark:bg-blue-950 text-[#2563EB] dark:text-[#60A5FA] font-bold text-xs flex items-center justify-center shrink-0 border border-blue-200 dark:border-blue-800">
              {initials}
            </div>
            {!isCollapsed && (
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                  {user?.nombre} {user?.apellido}
                </p>
                <p className="text-[11px] font-medium text-[var(--text-secondary)] uppercase tracking-wide truncate">
                  {user?.rol || 'APRENDIZ'}
                </p>
              </div>
            )}
          </div>

          <div className={`flex items-center gap-1.5 ${isCollapsed ? 'flex-col' : ''}`}>
            <button
              type="button"
              onClick={onOpenPerfil}
              title="Configuración y Perfil"
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] border border-transparent hover:border-[var(--border-color)] transition-colors"
            >
              <Settings size={14} />
              {!isCollapsed && <span>Perfil</span>}
            </button>
            <button
              type="button"
              onClick={onLogout}
              title="Cerrar sesión"
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
            >
              <LogOut size={14} />
              {!isCollapsed && <span>Salir</span>}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
