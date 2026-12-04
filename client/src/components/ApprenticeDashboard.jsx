import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import {
  Award,
  ClipboardList,
  CalendarCheck,
  Calendar,
  Bell,
  ArrowRight,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  UserCheck,
  BookOpen
} from 'lucide-react';

export default function ApprenticeDashboard({ user, onNavigate }) {
  const [loading, setLoading] = useState(true);
  const [competenciasRes, setCompetenciasRes] = useState(null);
  const [evidencias, setEvidencias] = useState([]);
  const [eventos, setEventos] = useState([]);
  const [notificaciones, setNotificaciones] = useState([]);
  const [asistenciaPct, setAsistenciaPct] = useState(null);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        const [comp, evs, evts, notifs, asis] = await Promise.all([
          api.competencias.getSeguimientoAprendiz(1).catch(() => null),
          api.evidencias.getPorCurso(1).catch(() => []),
          api.calendario.getEventos().catch(() => []),
          api.notificaciones.get(user?.id_usuario).catch(() => ({ notificaciones: [] })),
          api.asistencia.getEstadisticas(1).catch(() => null)
        ]);
        setCompetenciasRes(comp);
        setEvidencias(Array.isArray(evs) ? evs : []);
        setEventos(Array.isArray(evts) ? evts : []);
        setNotificaciones(notifs?.notificaciones || []);
        if (asis?.porcentajeAsistencia !== undefined) {
          setAsistenciaPct(asis.porcentajeAsistencia);
        }
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, [user?.id_usuario]);

  const resumenComp = competenciasRes?.resumen || {
    totalCompetencias: 0,
    aprobadas: 0,
    porcentajeGlobal: 0
  };

  const pendientes = evidencias.filter(ev => {
    const ultima = ev.entregas?.[0];
    return !ultima || ultima.estado === 'REQUIERE_CORRECCION' || ultima.estado === 'NO_APROBADA';
  });

  const aprobadasEv = evidencias.filter(ev => ev.entregas?.[0]?.estado === 'APROBADA').length;
  const proximosEventos = eventos
    .filter(e => e.estado !== 'CANCELADO' && new Date(e.fecha_inicio) >= new Date(Date.now() - 86400000))
    .slice(0, 4);

  const totalEv = Array.isArray(evidencias) ? evidencias.length : 0;
  const aprobadas = Array.isArray(evidencias)
    ? evidencias.filter((e) => (e.estado || '').toUpperCase() === 'APROBADA').length
    : 0;
  const pendientes = Array.isArray(evidencias)
    ? evidencias.filter((e) => (e.estado || '').toUpperCase() !== 'APROBADA')
    : [];
  const progreso = totalEv > 0 ? Math.round((aprobadas / totalEv) * 100) : 0;

  return (
    <div className="space-y-6 max-w-7xl mx-auto animate-fadeIn">
      {/* Encabezado de Bienvenida Personalizado */}
      <div className="edu-card p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[var(--brand-light)] text-[var(--brand-primary)] text-xs font-semibold">
            <GraduationCapBadge />
            <span>Portal del Aprendiz · SENA ADSO</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tracking-tight">
            Hola, {user?.nombre} {user?.apellido}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Consulta tu progreso formativo, entregas pendientes, próximos eventos y comunicaciones de tus instructores.
          </p>
        </div>

        {/* Progreso Global */}
        <div className="edu-card-sub p-4 sm:min-w-[260px] space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[var(--text-secondary)]">Avance de Competencias</span>
            <span className="font-bold text-[var(--brand-primary)]">{resumenComp.porcentajeGlobal}%</span>
          </div>
          <div className="w-full h-2.5 bg-[var(--border-subtle)] rounded-full overflow-hidden">
            <div
              className="h-full bg-[var(--brand-primary)] rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, Number(resumenComp.porcentajeGlobal) || 0)}%` }}
            />
          </div>
          <p className="text-[11px] text-[var(--text-secondary)]">
            {resumenComp.aprobadas} de {resumenComp.totalCompetencias} competencias acreditadas
          </p>
        </div>
      </div>

      {/* KPIs Reales */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Evidencias Aprobadas"
          value={loading ? '—' : `${aprobadasEv} / ${evidencias.length}`}
          subtitle="Actividades evaluadas"
          icon={CheckCircle2}
          tone="emerald"
          onClick={() => onNavigate('evidencias')}
        />
        <KpiCard
          title="Pendientes por Entregar"
          value={loading ? '—' : pendientes.length}
          subtitle="Requieren envío o ajuste"
          icon={ClipboardList}
          tone="amber"
          onClick={() => onNavigate('evidencias')}
        />
        <KpiCard
          title="Asistencia Acumulada"
          value={loading ? '—' : (asistenciaPct !== null ? `${asistenciaPct}%` : 'Sin datos')}
          subtitle="Registro presencial"
          icon={CalendarCheck}
          tone="blue"
          onClick={() => onNavigate('asistencia')}
        />
        <KpiCard
          title="Notificaciones"
          value={loading ? '—' : notificaciones.filter(n => !n.leida).length}
          subtitle="Mensajes sin leer"
          icon={Bell}
          tone="indigo"
          onClick={() => onNavigate('notificaciones')}
        />
      </div>

      {/* Accesos Rápidos */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { id: 'evidencias', label: 'Subir Evidencia', icon: ClipboardList },
          { id: 'perfil360', label: 'Mi Perfil 360°', icon: UserCheck },
          { id: 'aula_virtual', label: 'Aula Virtual LMS', icon: BookOpen },
          { id: 'ai', label: 'Consultar EDUNOVA AI', icon: Sparkles }
        ].map(action => {
          const Icon = action.icon;
          return (
            <button
              key={action.id}
              onClick={() => onNavigate(action.id)}
              className="edu-card p-3.5 flex items-center justify-between hover:border-[var(--brand-primary)] transition-colors text-left group"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[var(--brand-light)] text-[var(--brand-primary)] flex items-center justify-center shrink-0">
                  <Icon size={16} />
                </div>
                <span className="text-xs font-semibold text-[var(--text-primary)] truncate">{action.label}</span>
              </div>
              <ArrowRight size={14} className="text-[var(--text-secondary)] group-hover:text-[var(--brand-primary)] shrink-0" />
            </button>
          );
        })}
      </div>

      {/* Contenido Principal en 2 Columnas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Actividades Pendientes */}
        <div className="lg:col-span-7 edu-card p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
            <h2 className="text-sm font-bold text-[var(--text-primary)]">Actividades Pendientes</h2>
            <button
              onClick={() => onNavigate('evidencias')}
              className="text-xs font-semibold text-[var(--brand-primary)] hover:underline"
            >
              Ver todas
            </button>
          </div>

          {loading ? (
            <p className="text-xs text-[var(--text-secondary)] py-6 text-center">Cargando actividades...</p>
          ) : pendientes.length === 0 ? (
            <div className="py-8 text-center space-y-1">
              <CheckCircle2 size={24} className="mx-auto text-emerald-500" />
              <p className="text-sm font-medium text-[var(--text-primary)]">¡Estás al día!</p>
              <p className="text-xs text-[var(--text-secondary)]">No tienes evidencias pendientes por entregar.</p>
            </div>
          ) : (
            <div className="divide-y divide-[var(--border-subtle)]">
              {pendientes.slice(0, 5).map(ev => (
                <div key={ev.id_evidencia} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[var(--text-primary)] truncate">{ev.nombre}</p>
                    <p className="text-xs text-[var(--text-secondary)] flex items-center gap-2 mt-0.5">
                      <Clock size={12} />
                      <span>Límite: {ev.fecha_limite ? new Date(ev.fecha_limite).toLocaleDateString() : 'Abierta'}</span>
                      <span>· {ev.porcentaje}%</span>
                    </p>
                  </div>
                  <button
                    onClick={() => onNavigate('evidencias')}
                    className="edu-btn-secondary px-3 py-1.5 text-xs shrink-0"
                  >
                    Entregar
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Próximos Eventos y Notificaciones */}
        <div className="lg:col-span-5 space-y-6">
          <div className="edu-card p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5">
              <h2 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
                <Calendar size={15} className="text-[var(--brand-primary)]" />
                <span>Próximos Eventos</span>
              </h2>
              <button onClick={() => onNavigate('calendario')} className="text-xs font-semibold text-[var(--brand-primary)] hover:underline">
                Calendario
              </button>
            </div>
            {proximosEventos.length === 0 ? (
              <p className="text-xs text-[var(--text-secondary)] py-4 text-center">No hay eventos próximos programados.</p>
            ) : (
              <div className="space-y-2">
                {proximosEventos.map(evt => (
                  <div key={evt.id_evento} className="p-2.5 rounded-lg bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]">
                    <p className="text-xs font-semibold text-[var(--text-primary)]">{evt.titulo}</p>
                    <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                      {new Date(evt.fecha_inicio).toLocaleDateString()} · {evt.categoria}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[var(--text-secondary)]">Sin notificaciones nuevas por el momento.</p>
            )}
          </div>

          <div className="edu-card p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5">
              <h2 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
                <Bell size={15} className="text-[var(--brand-primary)]" />
                <span>Notificaciones Recientes</span>
              </h2>
              <button onClick={() => onNavigate('notificaciones')} className="text-xs font-semibold text-[var(--brand-primary)] hover:underline">
                Ver centro
              </button>
            </div>
            {notificaciones.length === 0 ? (
              <p className="text-xs text-[var(--text-secondary)] py-4 text-center">Sin notificaciones recientes.</p>
            ) : (
              <div className="space-y-2">
                {notificaciones.slice(0, 3).map(n => (
                  <div key={n.id_notificacion} className="p-2.5 rounded-lg bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]">
                    <p className="text-xs font-semibold text-[var(--text-primary)] truncate">{n.titulo}</p>
                    <p className="text-[11px] text-[var(--text-secondary)] line-clamp-2 mt-0.5">{n.mensaje}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function GraduationCapBadge() {
  return <Award size={14} />;
}

function KpiCard({ title, value, subtitle, icon: Icon, tone, onClick }) {
  const tones = {
    blue: 'bg-[#E5EFFB] dark:bg-[#263950] text-[#4D91D9]',
    emerald: 'bg-[#DDF3F0] dark:bg-[#263F40] text-[#268F88] dark:text-[#62C4BB]',
    amber: 'bg-[#FFF2DC] dark:bg-[#493B2D] text-[#D99A3D] dark:text-[#F0A85B]',
    indigo: 'bg-[#EAE4FC] dark:bg-[#303957] text-[#7968C9] dark:text-[#B9A8F5]',
  };
  return (
    <button
      onClick={onClick}
      className="edu-card p-5 text-left hover:border-[var(--brand-primary)] transition-all group"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-[var(--text-secondary)]">{title}</span>
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${tones[tone] || tones.blue}`}>
          <Icon size={16} />
        </div>
      </div>
      <p className="font-display text-2xl font-bold text-[var(--text-primary)] mt-2">{value}</p>
      <p className="text-[11px] text-[var(--text-secondary)] mt-1">{subtitle}</p>
    </button>
  );
}
