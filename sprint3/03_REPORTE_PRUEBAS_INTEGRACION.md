# EDUNOVA — SPRINT 3: REPORTE DE PRUEBAS DE INTEGRACIÓN

**Fecha de ejecución:** 2026-11-30  
**Entorno:** Node.js + Express (`localhost:4000`) + Prisma ORM + MySQL 8 (`edunova_db`, `localhost:3306`) + Vite React 18 (`localhost:3000`)  
**Rama Git:** `DEV`

---

## 1. Suite E2E de Integración (`node sprint3/test_sprint3_e2e.js`)

- **Resultado:** **8 Aprobadas, 0 Fallidas (100%)**
- **Casos validados:**
  1. `E2E-01`: Login Admin con token JWT válido.
  2. `E2E-02`: Login Instructor con token JWT válido.
  3. `E2E-03`: Login Aprendiz con token JWT válido.
  4. `E2E-04`: RBAC bloquea creación de ficha por `APRENDIZ` (`403 Forbidden`).
  5. `E2E-05`: Matrícula duplicada rechazada correctamente (`400`/`409`).
  6. `E2E-06`: Creación de evidencia, entregas versionadas `v1`/`v2` y calificación (`4.5`) persistidas en MySQL 8.
  7. `E2E-07`: Consulta de recuperaciones de ficha `3413988` operativa.
  8. `E2E-08`: Motor automático de alertas de asistencia/deserción operativo.

---

## 2. Suite Funcional Integral (`node scripts/test_full_functionality_flows.js`)

- **Resultado:** **23 Aprobadas, 0 Fallidas (100%)** (`FUNC-01` a `FUNC-23`).

---

## 3. Suite de Seguridad y Consistencia (`node scripts/test_cse_security_consistency.js`)

- **Resultado:** **11 Aprobadas, 0 Fallidas (100%)** (`CSE-01` a `CSE-11`, incluyendo conectividad MySQL 8, integridad de `schema.prisma`, rechazo JWT inválido `401`/`403`, RBAC, `npm audit` y build de producción Frontend `vite build`).
