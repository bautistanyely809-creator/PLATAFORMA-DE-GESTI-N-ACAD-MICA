import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import ApprenticeDashboard from './ApprenticeDashboard';
import InstructorDashboard from './InstructorDashboard';
import AdminDashboard from './AdminDashboard';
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

export default function Dashboard({ currentUser, onLogout }) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [showPerfilModal, setShowPerfilModal] = useState(false);

  const user = currentUser || {
    nombre: 'Anyely Valeria',
    apellido: 'Bautista',
    rol: 'APRENDIZ',
    correo: 'anyely.valeria@edunova.edu.co'
  };

  return (
    <div className="relative min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col lg:flex-row">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        user={user}
        onLogout={onLogout}
        isMobileOpen={isMobileSidebarOpen}
        setIsMobileOpen={setIsMobileSidebarOpen}
        onOpenPerfil={() => setShowPerfilModal(true)}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto h-screen bg-[var(--bg-canvas)]">
        <Header
          user={user}
          activeTab={activeTab}
          onLogout={onLogout}
          onToggleMobileSidebar={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
          onNavigate={setActiveTab}
        />

        <main className="p-4 sm:p-6 lg:p-8 flex-1">
          {activeTab === 'dashboard' && (
            user.rol === 'APRENDIZ' ? (
              <ApprenticeDashboard user={user} onNavigate={setActiveTab} />
            ) : user.rol === 'INSTRUCTOR' ? (
              <InstructorDashboard user={user} onNavigate={setActiveTab} />
            ) : (
              <AdminDashboard user={user} onNavigate={setActiveTab} />
            )
          )}

          {activeTab === 'competencias' && <CompetenciasModule user={user} />}
          {(activeTab === 'evidencias' || activeTab === 'calificaciones') && <EvidenciasModule user={user} />}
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
        <PerfilModal
          user={user}
          onClose={() => setShowPerfilModal(false)}
          onUserUpdated={() => {}}
        />
      )}
    </div>
  );
}
