import React, { useState, useEffect } from 'react';
import {
  Award,
  ClipboardList,
  CalendarCheck,
  Calendar,
  Bell,
  ArrowRight,
  CheckCircle2,
  Clock,
  Sparkles,
  BookOpen,
  GraduationCap
} from 'lucide-react';
import { api } from '../services/api';
import { StatusBadge, EmptyState } from './ui/SharedUI';
import { BannerSkeleton, StatCardSkeleton } from './Skeletons';
import Hero3DCanvas from './Hero3DCanvas';

export default function ApprenticeDashboard({ user, onNavigate }) {
  const [loading, setLoading] = useState(true);
  const [evidencias, setEvidencias] = useState([]);
  const [eventos, setEventos] = useState([]);
  const [notificaciones, setNotificaciones] = useState([]);

  useEffect(() => {
    let mounted = true;
    async function loadApprenticeData() {
      try {
        const [evRes, calRes, notRes] = await Promise.allSettled([
          api.evidencias.getPorCurso(1),
          api.calendario ? api.calendario.getEventos() : Promise.resolve([]),
          api.notificaciones ? api.notificaciones.getPorUsuario(user?.id_usuario || 3) : Promise.resolve([])
        ]);

        if (!mounted) return;
        setEvidencias(evRes.status === 'fulfilled' ? (evRes.value?.evidencias || evRes.value || []) : []);
        setEventos(calRes.status === 'fulfilled' ? (calRes.value?.eventos || calRes.value || []) : []);
        setNotificaciones(notRes.status === 'fulfilled' ? (notRes.value?.notificaciones || notRes.value || []) : []);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    loadApprenticeData();
    return () => { mounted = false; };
  }, [user?.id_usuario]);

  if (loading) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto">
        <BannerSkeleton />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCardSkeleton />
          <StatCardSkeleton />
          <StatCardSkeleton />
          <StatCardSkeleton />
        </div>
      </div>
    );
  }

  const totalEv = Array.isArray(evidencias) ? evidencias.length : 0;
  const aprobadas = Array.isArray(evidencias)
    ? evidencias.filter((e) => (e.estado || '').toUpperCase() === 'APROBADA').length
    : 0;
  const pendientes = Array.isArray(evidencias)
    ? evidencias.filter((e) => (e.estado || '').toUpperCase() !== 'APROBADA')
    : [];
  const progreso = totalEv > 0 ? Math.round((aprobadas / totalEv) * 100) : 0;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Saludo e Información de Formación */}
      <div className="edunova-card p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--color-primary-soft)] text-[var(--color-primary)] text-xs font-semibold">
            <GraduationCap size={14} />
            <span>Ficha ADSO 3413988 · Análisis y Desarrollo de Software</span>
          </div>
          <h1 className="font-display text-2xl sm:text-[28px] font-semibold text-[var(--text-primary)]">
            Hola, {user?.nombre} {user?.apellido}
          </h1>
          <p className="text-sm text-[var(--text-secondary)] max-w-xl leading-relaxed">
            Revisa tu progreso académico, entrega tus evidencias pendientes, consulta próximos eventos y mantente al día con tu formación.
          </p>

          {/* Barra de Progreso en Turquesa */}
          <div className="space-y-1.5 max-w-md pt-1">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-[var(--text-secondary)]">Progreso en Evidencias de la Ficha</span>
              <span className="text-[var(--color-turquoise)]">{progreso}% ({aprobadas}/{totalEv})</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-[var(--bg-surface-secondary)] overflow-hidden border border-[var(--border-secondary)]">
              <div
                className="h-full rounded-full bg-[#35A7A0] dark:bg-[#62C4BB] transition-all duration-500"
                style={{ width: `${progreso}%` }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button type="button" onClick={() => onNavigate('evidencias')} className="edunova-btn-primary">
              <ClipboardList size={16} />
              <span>Mis Evidencias</span>
            </button>
            <button type="button" onClick={() => onNavigate('ai')} className="edunova-btn-secondary">
              <Sparkles size={16} className="text-[var(--color-violet)]" />
              <span>Consultar EDUNOVA AI</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-[var(--bg-surface-secondary)] border border-[var(--border-secondary)] p-3">
          <Hero3DCanvas variant="bone" user={user} />
        </div>
      </div>

      {/* Accesos Rápidos e Indicadores Semánticos */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button type="button" onClick={() => onNavigate('evidencias')} className="edunova-card edunova-card-interactive p-5 text-left space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">Actividades Pendientes</span>
            <div className="w-8 h-8 rounded-lg bg-[var(--color-amber-bg)] text-[#D99A3D] dark:text-[#F0A85B] flex items-center justify-center">
              <ClipboardList size={16} />
            </div>
          </div>
          <p className="font-display text-3xl font-semibold text-[var(--text-primary)]">{pendientes.length}</p>
          <span className="text-xs font-semibold text-[var(--color-primary)] inline-flex items-center gap-1">
            Ir a entregar <ArrowRight size={12} />
          </span>
        </button>

        <button type="button" onClick={() => onNavigate('competencias')} className="edunova-card edunova-card-interactive p-5 text-left space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">Avance Formativo</span>
            <div className="w-8 h-8 rounded-lg bg-[var(--color-turquoise-bg)] text-[var(--color-turquoise)] flex items-center justify-center">
              <Award size={16} />
            </div>
          </div>
          <p className="font-display text-3xl font-semibold text-[var(--text-primary)]">{progreso}%</p>
          <span className="text-xs font-semibold text-[var(--color-turquoise)] inline-flex items-center gap-1">
            Ver matriz <ArrowRight size={12} />
          </span>
        </button>

        <button type="button" onClick={() => onNavigate('calendario')} className="edunova-card edunova-card-interactive p-5 text-left space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">Próximos Eventos</span>
            <div className="w-8 h-8 rounded-lg bg-[var(--color-primary-soft)] text-[var(--color-primary)] flex items-center justify-center">
              <Calendar size={16} />
            </div>
          </div>
          <p className="font-display text-3xl font-semibold text-[var(--text-primary)]">
            {Array.isArray(eventos) ? eventos.length : 0}
          </p>
          <span className="text-xs font-semibold text-[var(--color-primary)] inline-flex items-center gap-1">
            Ver agenda <ArrowRight size={12} />
          </span>
        </button>

        <button type="button" onClick={() => onNavigate('notificaciones')} className="edunova-card edunova-card-interactive p-5 text-left space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">Notificaciones</span>
            <div className="w-8 h-8 rounded-lg bg-[#EAE4FC] dark:bg-[#303957] text-[#7968C9] dark:text-[#B9A8F5] flex items-center justify-center">
              <Bell size={16} />
            </div>
          </div>
          <p className="font-display text-3xl font-semibold text-[var(--text-primary)]">
            {Array.isArray(notificaciones) ? notificaciones.length : 0}
          </p>
          <span className="text-xs font-semibold text-[var(--color-violet)] inline-flex items-center gap-1">
            Abrir bandeja <ArrowRight size={12} />
          </span>
        </button>
      </div>

      {/* Actividades Pendientes + Notificaciones / Accesos */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 edunova-card overflow-hidden">
          <div className="px-6 py-4 border-b border-[var(--border-secondary)] flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">Actividades y Evidencias</h3>
            <button type="button" onClick={() => onNavigate('evidencias')} className="text-xs font-semibold text-[var(--color-primary)] hover:underline">
              Ver todas
            </button>
          </div>
          {Array.isArray(evidencias) && evidencias.length > 0 ? (
            <div className="divide-y divide-[var(--border-secondary)]">
              {evidencias.slice(0, 5).map((ev, i) => (
                <div key={ev.id_evidencia || i} className="px-6 py-4 flex items-center justify-between gap-4 hover:bg-[var(--bg-surface-secondary)]/50 transition-colors">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[var(--text-primary)] truncate">{ev.nombre || ev.titulo}</p>
                    <p className="text-xs text-[var(--text-secondary)] flex items-center gap-1.5 mt-0.5">
                      <Clock size={12} />
                      <span>{ev.tipo || 'PRODUCTO'}</span>
                    </p>
                  </div>
                  <StatusBadge status={ev.estado || 'PENDIENTE'} />
                </div>
              ))}
            </div>
          ) : (
            <div className="p-6">
              <EmptyState icon={CheckCircle2} title="Todo al día" description="No tienes evidencias pendientes por entregar." />
            </div>
          )}
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="edunova-card p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">Notificaciones Recientes</h3>
              <button type="button" onClick={() => onNavigate('notificaciones')} className="text-xs font-semibold text-[var(--color-primary)] hover:underline">
                Ver más
              </button>
            </div>
            {Array.isArray(notificaciones) && notificaciones.length > 0 ? (
              <div className="space-y-2.5">
                {notificaciones.slice(0, 3).map((n, idx) => (
                  <div key={n.id_notificacion || idx} className="p-3 rounded-xl bg-[var(--bg-surface-secondary)] border border-[var(--border-secondary)]">
                    <p className="text-xs font-semibold text-[var(--text-primary)]">{n.titulo || 'Aviso Académico'}</p>
                    <p className="text-xs text-[var(--text-secondary)] mt-0.5 line-clamp-2">{n.mensaje || n.descripcion}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[var(--text-secondary)]">Sin notificaciones nuevas por el momento.</p>
            )}
          </div>

          <div className="edunova-card p-6 space-y-3">
            <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">Accesos Directos</h3>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { id: 'asistencia', label: 'Mi Asistencia', icon: CalendarCheck, color: 'text-[#4D91D9]' },
                { id: 'aula_virtual', label: 'Aula Virtual', icon: BookOpen, color: 'text-[var(--color-primary)]' },
                { id: 'perfil360', label: 'Mi Perfil 360°', icon: GraduationCap, color: 'text-[var(--color-violet)]' },
                { id: 'solicitudes', label: 'Solicitudes', icon: Clock, color: 'text-[var(--color-turquoise)]' }
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    className="p-3 rounded-xl border border-[var(--border-color)] hover:border-[var(--color-primary)] bg-[var(--bg-surface-secondary)]/40 flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)] transition-colors"
                  >
                    <Icon size={15} className={`${item.color} shrink-0`} />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
