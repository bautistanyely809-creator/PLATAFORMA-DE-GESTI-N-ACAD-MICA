import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import ApprenticeDashboard from './ApprenticeDashboard';
import CompetenciasModule from './modules/CompetenciasModule';
import EvidenciasModule from './modules/EvidenciasModule';
import RecuperacionesModule from './modules/RecuperacionesModule';
import AsistenciaModule from './modules/AsistenciaModule';
import ReportesModule from './modules/ReportesModule';
import NotificacionesModule from './modules/NotificacionesModule';
import AiModule from './modules/AiModule';
import CalendarioModule from './modules/CalendarioModule';
import Perfil360Module from './modules/Perfil360Module';
import AlertasModule from './modules/AlertasModule';
import AulaVirtualModule from './modules/AulaVirtualModule';
import AmbientesModule from './modules/AmbientesModule';
import SolicitudesModule from './modules/SolicitudesModule';
import UsuariosModule from './modules/UsuariosModule';
import AcademicoModule from './modules/AcademicoModule';
import PerfilModal from './PerfilModal';
import { api } from '../services/api';
import {
  Users,
  BookOpen,
  CalendarCheck,
  Sparkles,
  ClipboardList,
  AlertTriangle,
  Calendar,
  BarChart3,
  FileText,
  Layers,
  ShieldCheck,
  ArrowRight,
  Clock
} from 'lucide-react';

function InstructorDashboard({ user, onNavigate }) {
  const [loading, setLoading] = useState(true);
  const [fichas, setFichas] = useState([]);
  const [evidencias, setEvidencias] = useState([]);
  const [alertas, setAlertas] = useState([]);
  const [eventos, setEventos] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [fRes, eRes, aRes, cRes] = await Promise.all([
          api.academico.getFichas().catch(() => []),
          api.evidencias.getPorCurso(1).catch(() => []),
          api.alertas.getAlertas().catch(() => []),
          api.calendario.getEventos().catch(() => [])
        ]);
        setFichas(Array.isArray(fRes) ? fRes : []);
        setEvidencias(Array.isArray(eRes) ? eRes : []);
        setAlertas(Array.isArray(aRes) ? aRes : []);
        setEventos(Array.isArray(cRes) ? cRes : []);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const totalAprendices = fichas.reduce((acc, f) => acc + (f.total_aprendices || 0), 0);
  const entregasPorCalificar = evidencias.reduce((acc, ev) => {
    const pendientes = (ev.entregas || []).filter(ent => ent.estado === 'ENTREGADA' || ent.estado === 'EN_REVISION').length;
    return acc + pendientes;
  }, 0);
  const alertasActivas = alertas.filter(a => a.estado !== 'CERRADA' && a.estado !== 'RESUELTA');

  return (
    <div className="space-y-6 max-w-7xl mx-auto animate-fadeIn">
      <div className="edu-card p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--brand-light)] text-[var(--brand-primary)] text-xs font-semibold">
            Portal Docente · Instructor SENA
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tracking-tight">
            Bienvenido, {user.nombre} {user.apellido}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Supervisa tus fichas asignadas, evalúa entregas de evidencias, registra asistencia y emite reportes.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button onClick={() => onNavigate('evidencias')} className="edu-btn-primary px-4 py-2 text-xs flex items-center gap-1.5">
            <ClipboardList size={15} />
            <span>Evaluar Evidencias</span>
          </button>
          <button onClick={() => onNavigate('asistencia')} className="edu-btn-secondary px-4 py-2 text-xs flex items-center gap-1.5">
            <CalendarCheck size={15} />
            <span>Tomar Asistencia</span>
          </button>
        </div>
      </div>

      {/* KPIs Reales Docente */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Fichas Registradas" value={loading ? '—' : fichas.length} hint="Grupos en formación" icon={BookOpen} onClick={() => onNavigate('competencias')} />
        <StatCard label="Aprendices en Fichas" value={loading ? '—' : totalAprendices} hint="Matrículas activas" icon={Users} onClick={() => onNavigate('perfil360')} />
        <StatCard label="Entregas por Revisar" value={loading ? '—' : entregasPorCalificar} hint="Pendientes de calificación" icon={ClipboardList} onClick={() => onNavigate('evidencias')} />
        <StatCard label="Alertas Activas" value={loading ? '—' : alertasActivas.length} hint="Seguimiento preventivo" icon={AlertTriangle} onClick={() => onNavigate('alertas')} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Fichas Activas */}
        <div className="lg:col-span-7 edu-card p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
            <h2 className="text-sm font-bold text-[var(--text-primary)]">Fichas y Seguimiento Académico</h2>
            <button onClick={() => onNavigate('reportes')} className="text-xs font-semibold text-[var(--brand-primary)] hover:underline">
              Emitir Reportes
            </button>
          </div>
          {fichas.length === 0 ? (
            <p className="text-xs text-[var(--text-secondary)] py-6 text-center">No hay fichas activas registradas.</p>
          ) : (
            <div className="space-y-2.5">
              {fichas.map(f => (
                <div key={f.id_curso} className="p-3.5 rounded-lg bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                      {f.codigo ? `Ficha #${f.codigo} · ` : ''}{f.nombre}
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                      {f.programa?.nombre || 'Programa ADSO'} · {f.total_aprendices} aprendices
                    </p>
                  </div>
                  <button onClick={() => onNavigate('perfil360')} className="edu-btn-secondary px-3 py-1.5 text-xs">
                    Ver Expedientes
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Calendario y Accesos */}
        <div className="lg:col-span-5 edu-card p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
            <h2 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
              <Calendar size={15} className="text-[var(--brand-primary)]" />
              <span>Agenda Académica</span>
            </h2>
            <button onClick={() => onNavigate('calendario')} className="text-xs font-semibold text-[var(--brand-primary)] hover:underline">
              Abrir
            </button>
          </div>
          {eventos.length === 0 ? (
            <p className="text-xs text-[var(--text-secondary)] py-6 text-center">Sin eventos próximos.</p>
          ) : (
            <div className="space-y-2">
              {eventos.slice(0, 4).map(e => (
                <div key={e.id_evento} className="p-2.5 rounded-lg bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[var(--text-primary)] truncate">{e.titulo}</p>
                    <p className="text-[11px] text-[var(--text-secondary)]">{e.categoria}</p>
                  </div>
                  <span className="text-[11px] text-[var(--text-secondary)] shrink-0 flex items-center gap-1">
                    <Clock size={11} />
                    {new Date(e.fecha_inicio).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function AdminDashboard({ user, onNavigate }) {
  const [loading, setLoading] = useState(true);
  const [usuarios, setUsuarios] = useState([]);
  const [programas, setProgramas] = useState([]);
  const [fichas, setFichas] = useState([]);
  const [solicitudes, setSolicitudes] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [uRes, pRes, fRes, sRes] = await Promise.all([
          api.usuarios.getUsuarios().catch(() => []),
          api.academico.getProgramas().catch(() => []),
          api.academico.getFichas().catch(() => []),
          api.solicitudes.getSolicitudes().catch(() => [])
        ]);
        setUsuarios(Array.isArray(uRes) ? uRes : []);
        setProgramas(Array.isArray(pRes) ? pRes : []);
        setFichas(Array.isArray(fRes) ? fRes : []);
        setSolicitudes(Array.isArray(sRes) ? sRes : []);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const usuariosActivos = usuarios.filter(u => u.estado === 'ACTIVO').length;
  const solicitudesPendientes = solicitudes.filter(s => s.estado === 'RECIBIDA' || s.estado === 'EN_REVISION').length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto animate-fadeIn">
      <div className="edu-card p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--brand-light)] text-[var(--brand-primary)] text-xs font-semibold">
            <ShieldCheck size={13} />
            <span>Dirección Académica · Administrador</span>
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tracking-tight">
            Panel de Control Institucional, {user.nombre}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Supervisión global de cuentas, estructura curricular, fichas de formación y solicitudes institucionales.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button onClick={() => onNavigate('usuarios')} className="edu-btn-primary px-4 py-2 text-xs flex items-center gap-1.5">
            <Users size={15} />
            <span>Gestionar Usuarios</span>
          </button>
          <button onClick={() => onNavigate('academico')} className="edu-btn-secondary px-4 py-2 text-xs flex items-center gap-1.5">
            <Layers size={15} />
            <span>Programas y Fichas</span>
          </button>
        </div>
      </div>

      {/* KPIs Reales Admin */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Usuarios Activos" value={loading ? '—' : `${usuariosActivos} / ${usuarios.length}`} hint="Cuentas institucionales" icon={Users} onClick={() => onNavigate('usuarios')} />
        <StatCard label="Programas Activos" value={loading ? '—' : programas.length} hint="Oferta formativa SENA" icon={BookOpen} onClick={() => onNavigate('academico')} />
        <StatCard label="Fichas de Formación" value={loading ? '—' : fichas.length} hint="Grupos matriculados" icon={Layers} onClick={() => onNavigate('academico')} />
        <StatCard label="Solicitudes Pendientes" value={loading ? '—' : solicitudesPendientes} hint="Trámites por responder" icon={FileText} onClick={() => onNavigate('solicitudes')} />
      </div>

      {/* Actividad Reciente y Solicitudes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 edu-card p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
            <h2 className="text-sm font-bold text-[var(--text-primary)]">Últimos Usuarios Registrados</h2>
            <button onClick={() => onNavigate('usuarios')} className="text-xs font-semibold text-[var(--brand-primary)] hover:underline">
              Ver directorio
            </button>
          </div>
          <div className="divide-y divide-[var(--border-subtle)]">
            {usuarios.slice(0, 5).map(u => (
              <div key={u.id_usuario} className="py-2.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[var(--text-primary)] truncate">{u.nombre} {u.apellido}</p>
                  <p className="text-xs text-[var(--text-secondary)] truncate">{u.correo}</p>
                </div>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-[var(--text-primary)]">
                  {u.rol}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 edu-card p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
            <h2 className="text-sm font-bold text-[var(--text-primary)]">Accesos Administrativos</h2>
          </div>
          <div className="grid grid-cols-1 gap-2.5">
            {[
              { id: 'academico', label: 'Estructura Curricular y Matrículas', icon: Layers },
              { id: 'reportes', label: 'Centro de Reportes Oficiales', icon: BarChart3 },
              { id: 'ambientes', label: 'Gestión de Ambientes y Reservas', icon: BookOpen },
              { id: 'ai', label: 'Asistente EDUNOVA AI (MySQL 8)', icon: Sparkles }
            ].map(item => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className="p-3 rounded-lg bg-[var(--bg-surface-2)] hover:bg-[var(--bg-hover)] border border-[var(--border-subtle)] flex items-center justify-between text-left transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <Icon size={16} className="text-[var(--brand-primary)]" />
                    <span className="text-xs font-semibold text-[var(--text-primary)]">{item.label}</span>
                  </div>
                  <ArrowRight size={14} className="text-[var(--text-secondary)]" />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, hint, icon: Icon, onClick }) {
  return (
    <button onClick={onClick} className="edu-card p-5 text-left hover:border-[var(--brand-primary)] transition-all">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-[var(--text-secondary)]">{label}</span>
        <div className="w-8 h-8 rounded-lg bg-[var(--brand-light)] text-[var(--brand-primary)] flex items-center justify-center">
          <Icon size={16} />
        </div>
      </div>
      <p className="font-display text-2xl font-bold text-[var(--text-primary)] mt-2">{value}</p>
      <p className="text-[11px] text-[var(--text-secondary)] mt-1">{hint}</p>
    </button>
  );
}

export default function Dashboard({ currentUser, onLogout }) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [showPerfilModal, setShowPerfilModal] = useState(false);

  const user = currentUser || {
    nombre: 'Usuario',
    apellido: 'EDUNOVA',
    rol: 'APRENDIZ',
    correo: 'usuario@edunova.edu.co'
  };

  return (
    <div className="relative min-h-screen bg-transparent font-sans text-[var(--text-primary)] flex flex-col lg:flex-row">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        user={user}
        onLogout={onLogout}
        isMobileOpen={isMobileSidebarOpen}
        setIsMobileOpen={setIsMobileSidebarOpen}
        onOpenPerfil={() => setShowPerfilModal(true)}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto h-screen bg-transparent">
        <Header
          user={user}
          activeTab={activeTab}
          onLogout={onLogout}
          onToggleMobileSidebar={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
          onNavigate={setActiveTab}
        />

        <main className="p-3 sm:p-6 lg:p-8 3xl:p-10 flex-1 w-full">
          {activeTab === 'dashboard' && (
            user.rol === 'APRENDIZ' ? (
              <ApprenticeDashboard user={user} onNavigate={setActiveTab} />
            ) : user.rol === 'ADMIN' ? (
              <AdminDashboard user={user} onNavigate={setActiveTab} />
            ) : (
              <InstructorDashboard user={user} onNavigate={setActiveTab} />
            )
          )}

          {activeTab === 'competencias' && <CompetenciasModule user={user} />}
          {activeTab === 'evidencias' && <EvidenciasModule user={user} />}
          {activeTab === 'recuperaciones' && <RecuperacionesModule user={user} />}
          {activeTab === 'asistencia' && <AsistenciaModule user={user} />}
          {activeTab === 'reportes' && <ReportesModule user={user} />}
          {activeTab === 'notificaciones' && <NotificacionesModule user={user} onNavigate={setActiveTab} />}
          {activeTab === 'ai' && <AiModule user={user} />}
          {activeTab === 'calendario' && <CalendarioModule user={user} />}
          {activeTab === 'perfil360' && <Perfil360Module user={user} />}
          {activeTab === 'alertas' && <AlertasModule user={user} />}
          {activeTab === 'aula_virtual' && <AulaVirtualModule user={user} />}
          {activeTab === 'ambientes' && <AmbientesModule user={user} />}
          {activeTab === 'solicitudes' && <SolicitudesModule user={user} />}
          {activeTab === 'usuarios' && <UsuariosModule currentUser={user} />}
          {activeTab === 'academico' && <AcademicoModule currentUser={user} />}
        </main>
      </div>

      {showPerfilModal && (
        <PerfilModal user={user} onClose={() => setShowPerfilModal(false)} />
      )}
    </div>
  );
}
