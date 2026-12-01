# EDUNOVA — SPRINT 3: RESUMEN EJECUTIVO (APLICACIÓN INTEGRADA)

**Proyecto:** Plataforma de Gestión Académica EDUNOVA (AMS)  
**Ficha:** ADSO 3413988  
**Rama Git:** `DEV`  
**Stack Tecnológico:** React 18 + Tailwind CSS + Three.js (WebGL) | Node.js + Express | Prisma ORM | MySQL 8 (`edunova_db`)

---

## 1. Propósito del Sprint 3
Consolidar la **aplicación 100% integrada** de extremo a extremo (Frontend ↔ API REST ↔ Middlewares RBAC ↔ Prisma ORM ↔ MySQL 8), garantizando interfaces responsivas sin datos quemados (mocks), validaciones en ambas capas, operación completa de los módulos administrativos y M1–M7, sincronización con el SRS y verificación mediante pruebas automatizadas.

---

## 2. Contenido de la Carpeta `sprint3/`

| Archivo | Descripción |
| :--- | :--- |
| `00_RESUMEN_EJECUTIVO_SPRINT3.md` | Índice general, stack, arquitectura y guía de arranque de la aplicación integrada. |
| `01_INTERFACES_E_INTEGRACION_API.md` | Auditoría de vistas por rol (`ADMIN`, `INSTRUCTOR`, `APRENDIZ`), cliente HTTP (`api.js`), manejo global de errores y redirección automática de sesión. |
| `02_VALIDACIONES_Y_FUNCIONALIDADES.md` | Validaciones Frontend/Backend, matriz RBAC y verificación de operación real en MySQL 8 para Gestión Administrativa y M1–M7. |
| `03_REPORTE_PRUEBAS_INTEGRACION.md` | Evidencia y resultados de ejecución de las suites E2E, Funcionales y de Seguridad (CSE) al 100%. |
| `test_sprint3_e2e.js` | Suite automatizada de pruebas de integración End-to-End para los flujos críticos del Sprint 3. |

---

## 3. Comandos para Levantar la Aplicación Integrada

### A. Base de Datos (MySQL 8 + Prisma)
```powershell
cd server
npx prisma generate
npx prisma db push
```

### B. Backend (Puerto `4000`)
```powershell
cd server
node src/index.js
```

### C. Frontend (Puerto `3000`)
```powershell
cd client
npm.cmd run dev
```

### D. Ejecutar Pruebas de Integración Sprint 3
```powershell
node sprint3/test_sprint3_e2e.js
node scripts/test_full_functionality_flows.js
node scripts/test_cse_security_consistency.js
```
