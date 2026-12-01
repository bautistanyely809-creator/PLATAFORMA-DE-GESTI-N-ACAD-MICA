# EDUNOVA — SPRINT 3: VALIDACIONES Y FUNCIONALIDADES PRINCIPALES

## 1. Validaciones Frontend y Backend
- **Frontend:** Validación de campos obligatorios, formato de correo institucional, rangos de calificación (`0.0` a `5.0`) y formatos de archivo antes del envío.
- **Backend (Express + Prisma + MySQL 8):**
  - **Autenticación y RBAC:** `verifyToken` (`auth.middleware.js`) y `requireRole(...)` en `server/src/routes/` bloquean peticiones sin token (`401`) o con rol no autorizado (`403`).
  - **Reglas de negocio:**
    - Rechazo de matrícula duplicada (`400`/`409`) en `/api/academico/fichas/:id_curso/matricular`.
    - Validación de campos obligatorios en creación de evidencias (`El curso y el nombre de la evidencia son obligatorios`, `400`).
    - Bloqueo de re-entregas sobre evidencias ya evaluadas como `APROBADA` y bloqueo de extensiones peligrosas en `evidencias.controller.js`.

---

## 2. Funcionalidades Principales Conectadas a MySQL 8 (Sin Mocks)
- **Gestión Administrativa:** CRUD de usuarios (`ACTIVO`/`INACTIVO`), programas de formación, fichas/cursos (`3413988`), asignación de instructores y matrícula sin duplicados.
- **M1 — Competencias y RAPs:** Evaluación con registro inmutable en `HISTORIAL_SEGUIMIENTO` y cálculo porcentual de avance.
- **M2 — Evidencias:** Publicación por instructor, entrega versionada (`v1`, `v2`...) por aprendiz y calificación (`0.0` a `5.0`, aprobada `>= 3.5`) con retroalimentación.
- **M3 — Recuperaciones:** Detección de aprendices en refuerzo (`< 3.5`), asignación de planes de mejoramiento y auto-acreditación automática a `APROBADA` al calificar `>= 3.5`.
- **M4 — Asistencia:** Registro por sesión (`Asistió`, `Ausente`, `Retardo`), alertas automáticas (`>= 3` faltas consecutivas o `< 85%`) y gestión de excusas médicas.
- **M5 — Reportes:** Expediente Individual y Dossier Consolidado de Ficha para impresión/PDF con membrete SENA y exportación `.csv` UTF-8.
- **M6 — Notificaciones:** Disparo automático ante eventos académicos y marcado individual/masivo.
- **M7 — EDUNOVA AI:** Consultas contextuales conectadas a MySQL 8 con streaming token a token vía SSE.
