import React, { useState, useMemo, useEffect } from 'react';
import { 
  Search, 
  Bell, 
  Menu, 
  LogOut, 
  Clock, 
  BookOpen,
  ArrowRight,
  User,
  ShieldCheck
} from 'lucide-react';
import { useDebounce } from '../hooks/useDebounce';
import PerfilModal from './PerfilModal';
import { RoleAvatar, RoleBadge } from './RoleBadge';
import { api } from '../services/api';

export default function Header({ user, onLogout, onToggleMobileSidebar, onNavigate, onUserUpdated }) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showPerfilModal, setShowPerfilModal] = useState(false);
  const [rawQuery, setRawQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [totalNoLeidas, setTotalNoLeidas] = useState(0);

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
      AULA_VIRTUAL: 'aula',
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

  // Búsqueda con retardo (Debounce de 300ms)
  const debouncedQuery = useDebounce(rawQuery, 300);

  const catalog = [
    { title: 'Ingeniería Frontend Moderna (React y Tailwind)', type: 'Curso', tab: 'competencias' },
    { title: 'Sistemas Backend y APIs REST (Node y Express)', type: 'Curso', tab: 'competencias' },
    { title: 'Despacho de Prototipo UI en Figma', type: 'Evidencia', tab: 'evidencias' },
    { title: 'Esquema Relacional en MySQL 8', type: 'Evidencia', tab: 'evidencias' },
    { title: 'Interceptores Axios y JWT', type: 'Evidencia', tab: 'evidencias' },
    { title: 'Carlos Mendoza (Líder Técnico)', type: 'Docente', tab: 'usuarios' },
    { title: 'Laura Gómez (Líder Backend)', type: 'Docente', tab: 'usuarios' }
  ];

  const filteredSuggestions = useMemo(() => {
    if (!debouncedQuery.trim()) return [];
    const q = debouncedQuery.toLowerCase();
    return catalog.filter(item => item.title.toLowerCase().includes(q)).slice(0, 4);
  }, [debouncedQuery]);

  return (
    <header className="h-16 px-4 sm:px-6 bg-[#101010] border-b border-[#3d3a39] flex items-center justify-between shrink-0">
      
      {/* Barra de Búsqueda */}
      <div className="flex items-center gap-3 flex-1 max-w-lg relative">
        <button
          onClick={onToggleMobileSidebar}
          className="lg:hidden p-1.5 rounded-[3px] text-[#8a8380] hover:text-[#eeeeee] hover:bg-[#1d1a18] border border-[#3d3a39]"
          title="Abrir menú"
        >
          <Menu size={16} />
        </button>

        <div className="relative w-full">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8a8380]" />
          <input
            type="text"
            value={rawQuery}
            onChange={(e) => {
              setRawQuery(e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
            placeholder="Buscar actividades, cursos, telemetría..."
            className="w-full pl-9 pr-16 py-1.5 bg-[#1d1a18] border border-[#3d3a39] rounded-[3px] text-xs text-[#eeeeee] font-sans placeholder:text-[#8a8380] focus:outline-none focus:border-[#eeeeee] transition-colors"
          />
          <div className="hidden sm:flex items-center gap-1 absolute right-2.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 bg-[#101010] border border-[#3d3a39] rounded-[3px] text-[10px] font-mono text-[#8a8380]">
            <span>⌘K</span>
          </div>

          {/* Menú de Coincidencias Rápidas */}
          {showSuggestions && filteredSuggestions.length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-1.5 bg-[#1d1a18] border border-[#3d3a39] rounded-[3px] p-1.5 shadow-2xl z-50">
              <div className="font-mono text-[10px] text-[#8a8380] px-2 py-1 uppercase tracking-wider">
                Coincidencias Rápidas ({filteredSuggestions.length})
              </div>
              {filteredSuggestions.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setShowSuggestions(false);
                    setRawQuery('');
                    if (onNavigate) onNavigate(item.tab);
                  }}
                  className="w-full flex items-center justify-between p-2 rounded-[3px] hover:bg-[#101010] text-left text-xs transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <BookOpen size={13} className="text-[#a0ca92]" />
                    <span className="text-[#eeeeee]">{item.title}</span>
                  </div>
                  <span className="font-mono text-[10px] uppercase text-[#8a8380] bg-[#101010] px-1.5 py-0.5 rounded-[3px] border border-[#3d3a39]">
                    {item.type}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Controles del Lado Derecho */}
      <div className="flex items-center gap-3 sm:gap-4 ml-4">
        
        {/* Estado del Nodo en Vivo */}
        <div className="hidden md:flex items-center gap-2 px-2.5 py-1 rounded-[3px] bg-[#1d1a18] border border-[#3d3a39] text-xs font-mono">
          <span className="w-1.5 h-1.5 rounded-full bg-[#a0ca92]"></span>
          <span className="text-[11px] text-[#eeeeee] uppercase tracking-tight">NODO 01 // EN LÍNEA</span>
        </div>

        {/* Insignia Institucional */}
        <div className="hidden xl:flex items-center gap-2 px-2.5 py-1 rounded-[3px] border border-[#3d3a39] font-mono text-[11px] text-[#8a8380] uppercase">
          <span>SENA · REGIONAL HUILA</span>
        </div>

        {/* Notificaciones */}
        <div className="relative">
          <button 
            onClick={() => { setShowNotifications(!showNotifications); cargarNotificaciones(); }}
            title="Centro de notificaciones"
            className="p-1.5 rounded-[3px] bg-[#1d1a18] hover:bg-[#24211f] text-[#8a8380] hover:text-[#eeeeee] border border-[#3d3a39] transition-colors relative"
          >
            <Bell size={15} />
            {totalNoLeidas > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#ee6018] text-[#101010] font-mono text-[9px] font-bold flex items-center justify-center">
                {totalNoLeidas > 9 ? '9+' : totalNoLeidas}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-[#1d1a18] border border-[#3d3a39] rounded-[3px] shadow-2xl p-3 space-y-2 z-50">
              <div className="flex items-center justify-between pb-2 border-b border-[#3d3a39]">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs uppercase tracking-wider text-[#eeeeee]">
                    Notificaciones en Vivo
                  </span>
                  <span className="font-mono text-[10px] bg-[#ee6018]/15 text-[#ee6018] px-1.5 py-0.5 rounded-[3px] border border-[#ee6018]/30">
                    {totalNoLeidas} Nuevas
                  </span>
                </div>
                <button 
                  onClick={() => setShowNotifications(false)}
                  className="font-mono text-[10px] text-[#8a8380] hover:text-[#eeeeee] uppercase"
                >
                  Cerrar
                </button>
              </div>

              <div className="space-y-1.5 max-h-72 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="text-xs text-[#8a8380] py-4 text-center font-mono">Sin notificaciones recientes.</p>
                ) : notifications.slice(0, 8).map((item) => (
                  <button 
                    key={item.id_notificacion}
                    onClick={() => handleClickNotificacion(item)}
                    className={`w-full text-left p-2.5 bg-[#101010] hover:bg-[#151515] rounded-[3px] border border-[#3d3a39] space-y-1 transition-colors ${!item.leida ? 'border-l-2 border-l-[#ee6018]' : 'opacity-75'}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] text-[#eeeeee] uppercase tracking-wide truncate">
                        {item.titulo}
                      </span>
                      <span className="font-mono text-[10px] text-[#8a8380] flex items-center gap-1 shrink-0">
                        <Clock size={10} />
                        {new Date(item.fecha_creacion).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-xs text-[#8a8380] leading-snug line-clamp-2">
                      {item.mensaje}
                    </p>
                  </button>
                ))}
              </div>

              <button
                onClick={() => { setShowNotifications(false); onNavigate && onNavigate('notificaciones'); }}
                className="w-full py-1.5 bg-[#101010] hover:bg-[#151515] border border-[#3d3a39] text-[#ee6018] rounded-[3px] font-mono text-[10px] uppercase text-center mt-2 block transition-colors"
              >
                Abrir Centro de Notificaciones →
              </button>
            </div>
          )}
        </div>

        {/* Identidad de Usuario y Perfil Modal (HU-04) */}
        <div className="flex items-center gap-2.5 pl-2 sm:border-l sm:border-[#3d3a39]">
          <button
            onClick={() => setShowPerfilModal(true)}
            title="Ver y editar perfil (HU-04)"
            className="flex items-center gap-2 hover:opacity-80 transition-opacity"
          >
            <RoleAvatar rol={user?.rol} size="sm" />
            
            <div className="hidden lg:block text-left">
              <p className="text-xs text-[#eeeeee] font-normal leading-tight truncate max-w-[120px]">
                {user?.nombre}
              </p>
              <RoleBadge rol={user?.rol} showEmoji={false} className="mt-0.5 !py-0 !px-1 !text-[9px]" />
            </div>
          </button>

          <button
            onClick={onLogout}
            title="Cerrar sesión segura (HU-05)"
            className="hidden sm:flex p-1.5 rounded-[3px] text-[#8a8380] hover:text-[#ee6018] hover:bg-[#1d1a18] border border-transparent hover:border-[#3d3a39] transition-colors"
          >
            <LogOut size={15} />
          </button>
        </div>

      </div>

      {/* Modal de Actualización de Perfil (HU-04) */}
      {showPerfilModal && (
        <PerfilModal
          user={user}
          onClose={() => setShowPerfilModal(false)}
          onUserUpdated={(u) => {
            if (onUserUpdated) onUserUpdated(u);
          }}
        />
      )}

    </header>
  );
}
