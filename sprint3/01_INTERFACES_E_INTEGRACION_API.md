# EDUNOVA — SPRINT 3: INTERFACES E INTEGRACIÓN FRONTEND CON API

## 1. Construcción de Interfaces (Frontend)
- **Roles cubiertos:** `ADMIN`, `INSTRUCTOR` y `APRENDIZ`.
- **Componentes principales:**
  - `client/src/components/Auth.jsx`: Login y recuperación de contraseña.
  - `client/src/components/Dashboard.jsx` y `ApprenticeDashboard.jsx`: Vistas principales responsivas (escritorio, tablet y móvil) con Factory Design System / Ocean Tech Premium Glassmorphism.
  - `client/src/components/Header.jsx`, `Sidebar.jsx`, `Hero3DCanvas.jsx` (Three.js/WebGL), `Skeletons.jsx`.
  - **15 módulos en `client/src/components/modules/`:** `AcademicoModule`, `CompetenciasModule`, `EvidenciasModule`, `RecuperacionesModule`, `AsistenciaModule`, `ReportesModule`, `NotificacionesModule`, `AiModule`, `UsuariosModule`, `AlertasModule`, `AmbientesModule`, `AulaVirtualModule`, `CalendarioModule`, `Perfil360Module`, `SolicitudesModule`.
- **Estados visuales:** Indicadores de carga (`Skeletons`), estados vacíos, notificaciones toast de éxito/error y búsquedas con debounce.
- **Compilación de producción:** `vite build` ejecutado limpiamente (`✓ built in 12.99s`).

---

## 2. Integración Frontend ↔ API REST (`client/src/services/api.js`)
- **Inyección automática de JWT:** Todas las peticiones leen el token de `localStorage.getItem('edunova_current_user')` y envían `Authorization: Bearer <token>`.
- **Manejo global de errores HTTP (`401`, `403`, `404`, `500`):**
  - Se adjunta `err.status = response.status` al error lanzado para manejo granular en los módulos.
  - Ante `401 Unauthorized` en cualquier ruta protegida (excluyendo `/auth/login`), `api.js` limpia `edunova_current_user` de `localStorage` y dispara el evento `edunova:unauthorized`.
- **Redirección automática (`client/src/App.jsx`):**
  - `App.jsx` escucha `edunova:unauthorized` mediante `useEffect` y ejecuta `handleLogout()`, redirigiendo automáticamente a `<Auth />`.
