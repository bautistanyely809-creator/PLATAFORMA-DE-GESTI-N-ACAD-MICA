import React, { useState, useEffect } from 'react';
import {
  ClipboardList,
  CalendarCheck,
  Award,
  Calendar,
  ArrowRight,
  CheckCircle2,
  Clock,
  GraduationCap,
  Bell
} from 'lucide-react';
import { api } from '../services/api';
import { StatusBadge } from './ui/SharedUI';
import Hero3DCanvas from './Hero3DCanvas';

export default function InstructorDashboard({ user, onNavigate }) {
  const [loading, setLoading] = useState(true);
  const [evidencias, setEvidencias] = useState([]);
  const [fichas, setFichas] = useState([]);
  const [eventos, setEventos] = useState([]);

  useEffect(() => {
    let mounted = true;
    async function loadInstructorData() {
      try {
        const [evRes, fiRes, calRes] = await Promise.allSettled([
          api.evidencias.getPorCurso(1),
          api.academico.getFichas(),
          api.calendario ? api.calendario.getEventos() : Promise.resolve([])
        ]);

        if (!mounted) return;
        setEvidencias(evRes.status === 'fulfilled' ? (evRes.value?.evidencias || evRes.value || []) : []);
        setFichas(fiRes.status === 'fulfilled' ? (fiRes.value?.fichas || fiRes.value?.cursos || fiRes.value || []) : []);
        setEventos(calRes.status === 'fulfilled' ? (calRes.value?.eventos || calRes.value || []) : []);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    loadInstructorData();
    return () => { mounted = false; };
  }, []);

  const pendientes = Array.isArray(evidencias)
    ? evidencias.filter((e) => (e.estado || '').toUpperCase() !== 'APROBADA').length
    : 0;

  return (
    <div className="space-y-6 max-w-7xl 3xl:max-w-[1720px] mx-auto">
      <div className="edunova-card p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--color-primary-soft)] text-[var(--color-primary)] text-xs font-semibold">
            <GraduationCap size={14} />
            <span>Despacho Docente · Instructor Titular</span>
          </div>
          <h1 className="font-display text-2xl sm:text-[28px] font-semibold text-[var(--text-primary)]">
            Hola, Instructor {user?.nombre} {user?.apellido}
          </h1>
          <p className="text-sm text-[var(--text-secondary)] max-w-xl leading-relaxed">
            Gestiona la evaluación de evidencias, seguimiento de competencias (RAPs), asistencia diaria y planes de mejoramiento de tus fichas asignadas.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button type="button" onClick={() => onNavigate('evidencias')} className="edunova-btn-primary">
              <ClipboardList size={16} />
              <span>Evaluar Evidencias</span>
            </button>
            <button type="button" onClick={() => onNavigate('asistencia')} className="edunova-btn-secondary">
              <CalendarCheck size={16} className="text-[#4D91D9]" />
              <span>Registrar Asistencia</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-[var(--bg-surface-secondary)] border border-[var(--border-secondary)] p-3">
          <Hero3DCanvas variant="bone" user={user} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="edunova-card p-5 space-y-2">
          <span className="text-xs font-semibold text-[var(--text-secondary)]">Fichas Asignadas</span>
          <p className="font-display text-3xl font-semibold text-[var(--text-primary)]">
            {loading ? '—' : (Array.isArray(fichas) ? fichas.length : 1)}
          </p>
          <p className="text-xs font-medium text-[var(--color-primary)]">Cohortes activas</p>
        </div>

        <div className="edunova-card p-5 space-y-2">
          <span className="text-xs font-semibold text-[var(--text-secondary)]">Evidencias Publicadas</span>
          <p className="font-display text-3xl font-semibold text-[var(--text-primary)]">
            {loading ? '—' : (Array.isArray(evidencias) ? evidencias.length : 0)}
          </p>
          <p className="text-xs font-medium text-[var(--color-turquoise)]">En ficha ADSO 3413988</p>
        </div>

        <div className="edunova-card p-5 space-y-2">
          <span className="text-xs font-semibold text-[var(--text-secondary)]">Por Revisar / Activas</span>
          <p className="font-display text-3xl font-semibold text-[#D99A3D] dark:text-[#F0A85B]">
            {loading ? '—' : pendientes}
          </p>
          <button type="button" onClick={() => onNavigate('evidencias')} className="text-xs font-semibold text-[var(--color-primary)] hover:underline">
            Ir a calificar →
          </button>
        </div>

        <div className="edunova-card p-5 space-y-2">
          <span className="text-xs font-semibold text-[var(--text-secondary)]">Eventos en Agenda</span>
          <p className="font-display text-3xl font-semibold text-[var(--text-primary)]">
            {loading ? '—' : (Array.isArray(eventos) ? eventos.length : 0)}
          </p>
          <button type="button" onClick={() => onNavigate('calendario')} className="text-xs font-semibold text-[var(--color-violet)] hover:underline">
            Ver calendario →
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 edunova-card overflow-hidden">
          <div className="px-6 py-4 border-b border-[var(--border-secondary)] flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">Evidencias de la Ficha</h3>
            <button type="button" onClick={() => onNavigate('evidencias')} className="text-xs font-semibold text-[var(--color-primary)] hover:underline flex items-center gap-1">
              <span>Gestionar</span> <ArrowRight size={13} />
            </button>
          </div>
          <div className="divide-y divide-[var(--border-secondary)]">
            {Array.isArray(evidencias) && evidencias.length > 0 ? evidencias.slice(0, 5).map((ev, i) => (
              <div key={ev.id_evidencia || i} className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-[var(--bg-surface-secondary)]/50">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[var(--text-primary)] truncate">{ev.nombre || ev.titulo}</p>
                  <p className="text-xs text-[var(--text-secondary)] truncate">{ev.tipo || 'PRODUCTO'}</p>
                </div>
                <StatusBadge status={ev.estado || 'ACTIVA'} />
              </div>
            )) : (
              <p className="p-6 text-xs text-[var(--text-secondary)] text-center">No hay evidencias cargadas.</p>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 edunova-card p-6 space-y-4">
          <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">Acciones de Seguimiento</h3>
          <div className="space-y-2.5">
            {[
              { id: 'competencias', label: 'Evaluar Competencias y RAPs', icon: Award, color: 'text-[var(--color-primary)]' },
              { id: 'recuperaciones', label: 'Planes de Mejoramiento', icon: Clock, color: 'text-[#D95B63]' },
              { id: 'notificaciones', label: 'Notificaciones Académicas', icon: Bell, color: 'text-[#4D91D9]' },
              { id: 'calendario', label: 'Calendario Académico', icon: Calendar, color: 'text-[#F0A85B]' }
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className="w-full p-3 rounded-xl border border-[var(--border-color)] hover:border-[var(--color-primary)] bg-[var(--bg-surface-secondary)]/50 flex items-center justify-between text-left transition-all"
                >
                  <div className="flex items-center gap-3">
                    <Icon size={17} className={item.color} />
                    <span className="text-xs font-semibold text-[var(--text-primary)]">{item.label}</span>
                  </div>
                  <CheckCircle2 size={14} className="text-[var(--text-secondary)]" />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
