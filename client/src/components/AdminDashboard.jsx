import React, { useState, useEffect } from 'react';
import {
  Users,
  Layers,
  FileText,
  BarChart3,
  Plus,
  ArrowRight,
  ShieldCheck,
  Building2,
  CheckCircle2,
  Clock
} from 'lucide-react';
import { api } from '../services/api';
import { StatusBadge } from './ui/SharedUI';
import Hero3DCanvas from './Hero3DCanvas';

export default function AdminDashboard({ user, onNavigate }) {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    usuariosActivos: 0,
    totalUsuarios: 0,
    programas: 0,
    fichas: [],
    solicitudesPendientes: 0
  });

  useEffect(() => {
    let mounted = true;
    async function loadAdminData() {
      try {
        const [usersRes, progsRes, fichasRes, solRes] = await Promise.allSettled([
          api.usuarios.getUsuarios(),
          api.academico.getProgramas(),
          api.academico.getFichas(),
          api.solicitudes ? api.solicitudes.getTodas() : Promise.resolve([])
        ]);

        if (!mounted) return;

        const usersList = usersRes.status === 'fulfilled'
          ? (usersRes.value?.usuarios || usersRes.value?.data || (Array.isArray(usersRes.value) ? usersRes.value : []))
          : [];
        const progsList = progsRes.status === 'fulfilled'
          ? (progsRes.value?.programas || progsRes.value?.data || (Array.isArray(progsRes.value) ? progsRes.value : []))
          : [];
        const fichasList = fichasRes.status === 'fulfilled'
          ? (fichasRes.value?.fichas || fichasRes.value?.cursos || fichasRes.value?.data || (Array.isArray(fichasRes.value) ? fichasRes.value : []))
          : [];
        const solList = solRes.status === 'fulfilled'
          ? (solRes.value?.solicitudes || solRes.value?.data || (Array.isArray(solRes.value) ? solRes.value : []))
          : [];

        setStats({
          usuariosActivos: usersList.filter((u) => (u.estado || 'ACTIVO') === 'ACTIVO').length || usersList.length,
          totalUsuarios: usersList.length,
          programas: progsList.length,
          fichas: fichasList,
          solicitudesPendientes: solList.filter((s) => (s.estado || '').toUpperCase() === 'PENDIENTE').length
        });
      } finally {
        if (mounted) setLoading(false);
      }
    }
    loadAdminData();
    return () => { mounted = false; };
  }, []);

  return (
    <div className="space-y-6 max-w-7xl 3xl:max-w-[1720px] mx-auto">
      <div className="edunova-card p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--color-primary-soft)] text-[var(--color-primary)] text-xs font-semibold">
            <ShieldCheck size={14} />
            <span>Dirección Académica · Panel Administrativo</span>
          </div>
          <h1 className="font-display text-2xl sm:text-[28px] font-semibold text-[var(--text-primary)]">
            Bienvenido, {user?.nombre} {user?.apellido}
          </h1>
          <p className="text-sm text-[var(--text-secondary)] max-w-xl leading-relaxed">
            Supervisa la operación institucional en tiempo real: gestión de usuarios, programas de formación, fichas activas, trámites y analítica académica.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button type="button" onClick={() => onNavigate('academico')} className="edunova-btn-primary">
              <Plus size={16} />
              <span>Gestionar Fichas y Matrículas</span>
            </button>
            <button type="button" onClick={() => onNavigate('reportes')} className="edunova-btn-secondary">
              <BarChart3 size={16} className="text-[var(--color-violet)]" />
              <span>Reportes Institucionales</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-[var(--bg-surface-secondary)] border border-[var(--border-secondary)] p-3">
          <Hero3DCanvas variant="bone" user={user} />
        </div>
      </div>

      {/* 4 Indicadores Reales */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="edunova-card p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">Usuarios Activos</span>
            <div className="w-8 h-8 rounded-lg bg-[var(--color-primary-soft)] text-[var(--color-primary)] flex items-center justify-center">
              <Users size={16} />
            </div>
          </div>
          <p className="font-display text-3xl font-semibold text-[var(--text-primary)]">
            {loading ? '—' : stats.usuariosActivos}
          </p>
          <p className="text-xs text-[var(--text-secondary)]">
            De {stats.totalUsuarios} cuentas registradas
          </p>
        </div>

        <div className="edunova-card p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">Programas Activos</span>
            <div className="w-8 h-8 rounded-lg bg-[var(--color-turquoise-bg)] text-[var(--color-turquoise)] flex items-center justify-center">
              <Layers size={16} />
            </div>
          </div>
          <p className="font-display text-3xl font-semibold text-[var(--text-primary)]">
            {loading ? '—' : stats.programas}
          </p>
          <p className="text-xs text-[var(--color-turquoise)] flex items-center gap-1">
            <CheckCircle2 size={13} /> Oferta curricular vigente
          </p>
        </div>

        <div className="edunova-card p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">Fichas en Ejecución</span>
            <div className="w-8 h-8 rounded-lg bg-[#EAE4FC] dark:bg-[#303957] text-[var(--color-violet)] flex items-center justify-center">
              <Building2 size={16} />
            </div>
          </div>
          <p className="font-display text-3xl font-semibold text-[var(--text-primary)]">
            {loading ? '—' : stats.fichas.length}
          </p>
          <p className="text-xs text-[var(--text-secondary)]">Cohortes en MySQL 8</p>
        </div>

        <div className="edunova-card p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">Solicitudes Pendientes</span>
            <div className="w-8 h-8 rounded-lg bg-[var(--color-amber-bg)] text-[#D99A3D] dark:text-[#F0A85B] flex items-center justify-center">
              <FileText size={16} />
            </div>
          </div>
          <p className="font-display text-3xl font-semibold text-[var(--text-primary)]">
            {loading ? '—' : stats.solicitudesPendientes}
          </p>
          <button
            type="button"
            onClick={() => onNavigate('solicitudes')}
            className="text-xs font-semibold text-[var(--color-primary)] hover:underline flex items-center gap-1"
          >
            <span>Revisar trámites</span> <ArrowRight size={12} />
          </button>
        </div>
      </div>

      {/* Tabla de Fichas + Accesos Rápidos */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 edunova-card overflow-hidden">
          <div className="px-6 py-4 border-b border-[var(--border-secondary)] flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">Fichas Académicas</h3>
              <p className="text-xs text-[var(--text-secondary)]">Estado en tiempo real de cohortes registradas</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('academico')}
              className="text-xs font-semibold text-[var(--color-primary)] hover:underline flex items-center gap-1"
            >
              <span>Ver todas</span> <ArrowRight size={13} />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[var(--bg-surface-secondary)] border-b border-[var(--border-color)] text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  <th className="py-3 px-6">ID / Ficha</th>
                  <th className="py-3 px-4">Nombre / Programa</th>
                  <th className="py-3 px-4">Aprendices</th>
                  <th className="py-3 px-6">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-secondary)] text-sm">
                {stats.fichas.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-xs text-[var(--text-secondary)]">
                      {loading ? 'Cargando fichas...' : 'No hay fichas registradas en este momento.'}
                    </td>
                  </tr>
                ) : (
                  stats.fichas.slice(0, 5).map((f, idx) => (
                    <tr key={f.id_curso || f.id || idx} className="hover:bg-[var(--bg-surface-secondary)]/60 transition-colors">
                      <td className="py-3.5 px-6 font-mono text-xs font-semibold text-[var(--color-primary)]">
                        #{f.codigo || f.id_curso}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-[var(--text-primary)]">
                        {f.nombre || f.programa?.nombre || 'Análisis y Desarrollo de Software'}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[var(--text-secondary)]">
                        {f.total_aprendices ?? 0} matriculados
                      </td>
                      <td className="py-3.5 px-6">
                        <StatusBadge status={f.estado || 'ACTIVO'} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-4 edunova-card p-6 space-y-4">
          <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">Accesos Rápidos</h3>
          <div className="space-y-2.5">
            {[
              { id: 'usuarios', label: 'Gestionar Cuentas y Roles', icon: Users, desc: 'Crear, activar o inactivar usuarios', color: 'text-[var(--color-primary)]', bg: 'bg-[var(--color-primary-soft)]' },
              { id: 'academico', label: 'Programas y Matrículas', icon: Layers, desc: 'Asignar instructores y fichas', color: 'text-[var(--color-violet)]', bg: 'bg-[#EAE4FC] dark:bg-[#303957]' },
              { id: 'ambientes', label: 'Ambientes y Reservas', icon: Building2, desc: 'Aulas y laboratorios TIC', color: 'text-[var(--color-turquoise)]', bg: 'bg-[var(--color-turquoise-bg)]' },
              { id: 'alertas', label: 'Alertas Tempranas', icon: Clock, desc: 'Seguimiento preventivo de deserción', color: 'text-[#E88936]', bg: 'bg-[var(--color-amber-bg)]' }
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className="w-full p-3 rounded-xl border border-[var(--border-color)] hover:border-[var(--color-primary)] bg-[var(--bg-surface-secondary)]/40 flex items-center gap-3 text-left transition-all"
                >
                  <div className={`w-9 h-9 rounded-lg ${item.bg} ${item.color} flex items-center justify-center shrink-0`}>
                    <Icon size={17} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[var(--text-primary)] truncate">{item.label}</p>
                    <p className="text-[11px] text-[var(--text-secondary)] truncate">{item.desc}</p>
                  </div>
                  <ArrowRight size={14} className="text-[var(--text-secondary)] shrink-0" />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
