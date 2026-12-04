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
        { id: 'dashboard', label: 'Panel Principal', icon: LayoutDashboard, accent: 'text-[#4056A1] dark:text-[#8F9FE8]' },
        { id: 'competencias', label: 'Competencias y RAPs', icon: Award, accent: 'text-[#4056A1] dark:text-[#8F9FE8]' },
        { id: 'evidencias', label: 'Gestión de Evidencias', icon: ClipboardList, accent: 'text-[#268F88] dark:text-[#62C4BB]' },
        { id: 'recuperaciones', label: 'Recuperaciones', icon: RotateCcw, accent: 'text-[#D95B63]' },
        { id: 'asistencia', label: 'Control de Asistencia', icon: CalendarCheck, accent: 'text-[#4D91D9]' },
      ]
    },
    ...(user?.rol === 'ADMIN' || user?.rol === 'INSTRUCTOR' ? [{
      group: 'Gestión Institucional',
      items: [
        { id: 'usuarios', label: 'Directorio de Usuarios', icon: Users, accent: 'text-[#4056A1] dark:text-[#8F9FE8]' },
        { id: 'academico', label: 'Programas y Fichas', icon: Layers, accent: 'text-[#4056A1] dark:text-[#8F9FE8]' }
      ]
    }] : []),
    {
      group: 'Analítica y Comunicaciones',
      items: [
        { id: 'reportes', label: 'Reportes PDF y Excel', icon: BarChart3, accent: 'text-[#7968C9] dark:text-[#A99AEF]' },
        { id: 'notificaciones', label: 'Centro de Notificaciones', icon: Bell, accent: 'text-[#4D91D9]' },
      ]
    },
    {
      group: 'Inteligencia Artificial',
      items: [
        { id: 'ai', label: 'EDUNOVA AI', icon: Sparkles, accent: 'text-[#8B7BD8] dark:text-[#B9A8F5]', badge: 'IA' },
      ]
    },
    {
      group: 'Ecosistema Campus',
      items: [
        { id: 'calendario', label: 'Calendario Académico', icon: Calendar, accent: 'text-[#F0A85B]' },
        { id: 'perfil360', label: 'Perfil Académico 360°', icon: UserCheck, accent: 'text-[#4056A1] dark:text-[#8F9FE8]' },
        { id: 'alertas', label: 'Alertas Tempranas', icon: AlertTriangle, accent: 'text-[#E88936]' },
        { id: 'aula_virtual', label: 'Aula Virtual LMS', icon: BookOpen, accent: 'text-[#4056A1] dark:text-[#8F9FE8]' },
        { id: 'ambientes', label: 'Ambientes y Reservas', icon: Building2, accent: 'text-[#35A7A0] dark:text-[#62C4BB]' },
        { id: 'solicitudes', label: 'Trámites y Solicitudes', icon: FileText, accent: 'text-[#268F88] dark:text-[#62C4BB]' },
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
          className="fixed inset-0 bg-[#171923]/60 z-40 lg:hidden backdrop-blur-sm"
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Navegación principal"
        className={`
          fixed lg:static top-0 bottom-0 left-0 z-50
          bg-[var(--bg-sidebar)] border-r border-[var(--border-color)]
          flex flex-col justify-between transition-all duration-200 ease-in-out
          ${isCollapsed ? 'w-[76px]' : 'w-68 sm:w-72'}
          ${isMobileOpen ? 'translate-x-0 shadow-elevated' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* Cabecera / Marca */}
        <div className="h-16 px-4 border-b border-[var(--border-secondary)] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-9 h-9 rounded-xl bg-[#4056A1] text-white flex items-center justify-center shrink-0">
              <GraduationCap size={20} className="text-[#B9A8F5]" />
            </div>
            {!isCollapsed && (
              <div className="truncate">
                <span className="font-display text-sm font-bold tracking-tight text-[var(--text-primary)] block truncate">
                  EDUNOVA
                </span>
                <span className="text-[11px] font-medium text-[var(--text-secondary)] block truncate">
                  Digital Learning · SENA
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
        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-5">
          {navItems.map((section) => {
            const isOpen = openGroups[section.group] !== false;
            return (
              <div key={section.group} className="space-y-1.5">
                {!isCollapsed && (
                  <button
                    type="button"
                    onClick={() => toggleGroup(section.group)}
                    className="w-full flex items-center justify-between px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-disabled)] hover:text-[var(--text-primary)] transition-colors"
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
                            w-full flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-medium transition-all relative
                            ${isCollapsed ? 'justify-center px-0' : ''}
                            ${isActive
                              ? 'bg-[var(--color-primary-soft)] text-[var(--color-primary)] font-semibold'
                              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-secondary)]'
                            }
                          `}
                        >
                          {isActive && !isCollapsed && (
                            <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[var(--color-primary)]" />
                          )}
                          <Icon size={18} className={`shrink-0 ${isActive ? 'text-[var(--color-primary)]' : item.accent}`} />
                          {!isCollapsed && (
                            <span className="truncate flex-1 text-left">{item.label}</span>
                          )}
                          {!isCollapsed && item.badge && (
                            <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded-md bg-[#EAE4FC] text-[#7968C9] dark:bg-[#303957] dark:text-[#B9A8F5]">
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
        <div className="p-3 border-t border-[var(--border-secondary)] bg-[var(--bg-surface-secondary)]/50 space-y-2 shrink-0">
          <div className={`flex items-center gap-3 ${isCollapsed ? 'justify-center' : ''}`}>
            <div className="w-9 h-9 rounded-full bg-[var(--color-primary-soft)] text-[var(--color-primary)] font-bold text-xs flex items-center justify-center shrink-0 border border-[var(--border-color)]">
              {initials}
            </div>
            {!isCollapsed && (
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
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
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-medium text-[#D95B63] hover:bg-[#FCE8E9] dark:hover:bg-[#482B33] transition-colors"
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
