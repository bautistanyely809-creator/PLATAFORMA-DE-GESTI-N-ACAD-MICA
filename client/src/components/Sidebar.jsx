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
  Settings
} from 'lucide-react';
import { RoleAvatar, RoleBadge } from './RoleBadge';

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
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [collapsedGroups, setCollapsedGroups] = useState({});

  const navItems = [
    {
      group: 'Núcleo Académico',
      items: [
        { id: 'dashboard', label: 'Panel de Control', icon: LayoutDashboard, accent: 'text-[#4056A1] dark:text-[#8F9FE8]' },
        { id: 'competencias', label: 'Competencias y RAPs', icon: Award, accent: 'text-[#4056A1] dark:text-[#8F9FE8]' },
        { id: 'evidencias', label: 'Gestión de Evidencias', icon: ClipboardList, accent: 'text-[#268F88] dark:text-[#62C4BB]' },
        { id: 'recuperaciones', label: 'Recuperaciones', icon: RotateCcw, accent: 'text-[#9B83D5]' },
        { id: 'asistencia', label: 'Control de Asistencia', icon: CalendarCheck, accent: 'text-[#4D91D9]' },
      ]
    },
    ...(user?.rol === 'ADMIN' ? [{
      group: 'Gestión Institucional',
      items: [
        { id: 'usuarios', label: 'Directorio de Usuarios', icon: Users, accent: 'text-[#4056A1] dark:text-[#8F9FE8]' },
        { id: 'academico', label: 'Estructura Curricular', icon: Layers, accent: 'text-[#4056A1] dark:text-[#8F9FE8]' }
      ]
    }] : []),
    {
      group: 'Analítica y Comunicaciones',
      items: [
        { id: 'reportes', label: 'Reportes PDF y Excel', icon: BarChart3, accent: 'text-[#7968C9] dark:text-[#A99AEF]' },
        { id: 'notificaciones', label: 'Notificaciones', icon: Bell, accent: 'text-[#4D91D9]' },
      ]
    },
    {
      group: 'Inteligencia Artificial',
      items: [
        { id: 'ai', label: 'EDUNOVA AI', icon: Sparkles, badge: 'En vivo', accent: 'text-[#7968C9] dark:text-[#B9A8F5]' },
      ]
    },
    {
      group: 'Módulos de Expansión',
      items: [
        { id: 'calendario', label: 'Calendario Académico', icon: Calendar, accent: 'text-[#D99A3D] dark:text-[#F0A85B]' },
        { id: 'perfil360', label: 'Perfil Académico 360°', icon: UserCheck, accent: 'text-[#4056A1] dark:text-[#8F9FE8]' },
        { id: 'alertas', label: 'Alertas Tempranas', icon: AlertTriangle, badge: 'Preventivo', accent: 'text-[#E88936]' },
        { id: 'aula_virtual', label: 'Aula Virtual LMS', icon: BookOpen, accent: 'text-[#4056A1] dark:text-[#8F9FE8]' },
        { id: 'ambientes', label: 'Gestión de Ambientes', icon: Building2, accent: 'text-[#268F88] dark:text-[#62C4BB]' },
        { id: 'solicitudes', label: 'Centro de Solicitudes', icon: FileText, accent: 'text-[#268F88] dark:text-[#62C4BB]' },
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

  const toggleGroup = (group) => {
    setCollapsedGroups((prev) => ({ ...prev, [group]: !prev[group] }));
  };

  return (
    <>
      {isMobileOpen && (
        <div
          onClick={() => setIsMobileOpen(false)}
          className="fixed inset-0 bg-slate-950/60 z-40 lg:hidden backdrop-blur-sm"
        />
      )}

      <aside
        aria-label="Menú principal"
        className={`
          fixed lg:static top-0 bottom-0 left-0 z-50
          bg-[var(--bg-nav)] border-r border-[var(--border-subtle)] flex flex-col justify-between
          transition-all duration-200 ease-in-out
          ${isCollapsed ? 'w-[72px]' : 'w-64'}
          ${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* Cabecera Institucional */}
        <div className="h-16 px-4 border-b border-[var(--border-subtle)] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-9 h-9 rounded-xl bg-[var(--brand-primary)] text-[var(--brand-on-primary)] flex items-center justify-center font-display font-bold text-base shadow-sm shrink-0 overflow-hidden">
              <img
                src="/edunova-logo.png"
                alt="EDUNOVA"
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  e.currentTarget.parentElement.textContent = 'E';
                }}
              />
            </div>

            {!isCollapsed && (
              <div className="truncate">
                <span className="font-display text-sm font-bold tracking-tight text-[var(--text-primary)] block truncate">
                  EDUNOVA
                </span>
                <span className="text-[11px] text-[var(--text-secondary)] block truncate">
                  Gestión Académica SENA
                </span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden lg:flex p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors"
            title={isCollapsed ? 'Expandir menú' : 'Contraer menú'}
            aria-label={isCollapsed ? 'Expandir menú' : 'Contraer menú'}
          >
            {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>

        {/* Navegación por Categorías */}
        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-4">
          <nav className="space-y-4">
            {navItems.map((section) => {
              const isGroupCollapsed = collapsedGroups[section.group];
              return (
                <div key={section.group} className="space-y-1">
                  {!isCollapsed && (
                    <button
                      type="button"
                      onClick={() => toggleGroup(section.group)}
                      className="w-full flex items-center justify-between px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                    >
                      <span>{section.group}</span>
                      <ChevronDown
                        size={12}
                        className={`transition-transform duration-150 ${isGroupCollapsed ? '-rotate-90' : ''}`}
                      />
                    </button>
                  )}

                  {!isGroupCollapsed && section.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;

                    return (
                      <div key={item.id} className="relative group">
                        <button
                          onClick={() => handleNavClick(item.id)}
                          className={`
                            w-full flex items-center rounded-lg text-[13px] transition-all duration-150
                            ${isCollapsed ? 'justify-center p-2.5' : 'justify-between px-3 py-2'}
                            ${isActive
                              ? 'bg-[var(--brand-light)] text-[var(--brand-primary)] font-semibold'
                              : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] font-medium'
                            }
                          `}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <Icon
                              size={17}
                              className={`shrink-0 ${isActive ? 'text-[var(--brand-primary)]' : (item.accent || 'text-[var(--text-secondary)]')}`}
                            />
                            {!isCollapsed && (
                              <span className="truncate">{item.label}</span>
                            )}
                          </div>

                          {!isCollapsed && item.badge && (
                            <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full shrink-0 ${
                              item.id === 'alertas'
                                ? 'bg-[#FFF2DC] dark:bg-[#493B2D] text-[#D99A3D] dark:text-[#F0A85B]'
                                : 'bg-[#EAE4FC] dark:bg-[#2B3041] text-[#7968C9] dark:text-[#B9A8F5]'
                            }`}>
                              {item.badge}
                            </span>
                          )}
                        </button>

                        {isCollapsed && (
                          <div className="absolute left-full top-1/2 -translate-y-1/2 ml-2.5 px-2.5 py-1.5 bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)] shadow-lg text-xs font-medium rounded-lg whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50">
                            {item.label}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </nav>
        </div>

        {/* Pie de Usuario */}
        <div className="p-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] relative shrink-0">
          <div className="flex items-center justify-between gap-1">
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className={`flex items-center gap-2.5 rounded-lg hover:bg-[var(--bg-hover)] p-1.5 transition-all text-left flex-1 min-w-0 ${isCollapsed ? 'justify-center' : ''}`}
            >
              <RoleAvatar rol={user?.rol} size="md" />

              {!isCollapsed && (
                <div className="truncate">
                  <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                    {user?.nombre} {user?.apellido}
                  </p>
                  <RoleBadge rol={user?.rol} className="mt-0.5 !py-0 !px-1.5 !text-[10px]" />
                </div>
              )}
            </button>

            {!isCollapsed && (
              <button
                onClick={onLogout}
                title="Cerrar sesión"
                aria-label="Cerrar sesión"
                className="p-2 text-[var(--text-secondary)] hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
              >
                <LogOut size={16} />
              </button>
            )}
          </div>

          {showProfileMenu && (
            <div className="absolute bottom-full left-3 right-3 mb-2 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-2 shadow-modal space-y-1 text-xs z-50">
              <div className="px-2.5 py-2 border-b border-[var(--border-subtle)]">
                <p className="font-semibold text-[var(--text-primary)] truncate">{user?.nombre} {user?.apellido}</p>
                <p className="text-[11px] text-[var(--text-secondary)] truncate">{user?.correo}</p>
              </div>

              <button
                onClick={() => {
                  if (onOpenPerfil) onOpenPerfil();
                  setShowProfileMenu(false);
                }}
                className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors text-left font-medium"
              >
                <Settings size={14} className="text-[var(--brand-primary)]" />
                <span>Configuración de Perfil</span>
              </button>

              <button
                onClick={onLogout}
                className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-colors font-medium text-left"
              >
                <LogOut size={14} />
                <span>Cerrar Sesión</span>
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
