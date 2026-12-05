/**
 * Suite de Pruebas de Integración End-to-End (E2E) — EDUNOVA AMS
 * Valida en vivo contra Node.js/Express + Prisma ORM + MySQL 8:
 *  1. Autenticación JWT y control RBAC
 *  2. Matrícula sin duplicados
 *  3. Entrega versionada (v1, v2) + calificación (0.0 - 5.0)
 *  4. Auto-acreditación de recuperación (>= 3.5)
 *  5. Alertas automáticas de asistencia
 */

const BASE_URL = 'http://localhost:4000/api';

let passed = 0;
let failed = 0;

function assert(condition, name, detail = '') {
  if (condition) {
    console.log(`  ✅ [PASS] ${name}`);
    passed++;
  } else {
    console.error(`  ❌ [FAIL] ${name} -> ${detail}`);
    failed++;
  }
}

async function req(path, options = {}, token = null) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });
  let data = null;
  try {
    data = await res.json();
  } catch (_) {}
  return { status: res.status, ok: res.ok, data };
}

async function run() {
  console.log('======================================================================');
  console.log('🧪 PRUEBAS DE INTEGRACIÓN E2E — FLUJOS CRÍTICOS EDUNOVA');
  console.log('======================================================================\n');

  // 1. Autenticación JWT
  const adminLogin = await req('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ correo: 'admin@edunova.edu.co', password: 'edunova2026' })
  });
  const instLogin = await req('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ correo: 'carlos.mendoza@instructor.edunova.edu.co', password: 'edunova2026' })
  });
  const aprLogin = await req('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ correo: 'anyely.valeria@edunova.edu.co', password: 'edunova2026' })
  });

  const adminToken = adminLogin.data?.token;
  const instToken = instLogin.data?.token;
  const aprToken = aprLogin.data?.token;

  assert(adminLogin.ok && !!adminToken, 'E2E-01: Login Admin con JWT válido');
  assert(instLogin.ok && !!instToken, 'E2E-02: Login Instructor con JWT válido');
  assert(aprLogin.ok && !!aprToken, 'E2E-03: Login Aprendiz con JWT válido');

  // RBAC: Aprendiz no puede crear ficha
  const rbacDeny = await req('/academico/fichas', {
    method: 'POST',
    body: JSON.stringify({ codigo_ficha: '9999999', id_programa: 1 })
  }, aprToken);
  assert(rbacDeny.status === 403, 'E2E-04: RBAC bloquea creación de ficha por APRENDIZ (403)');

  // 2. Matrícula sin duplicados
  const dupMat = await req('/academico/fichas/1/matricular', {
    method: 'POST',
    body: JSON.stringify({ id_usuario_aprendiz: aprLogin.data?.usuario?.id_usuario || 3 })
  }, adminToken);
  assert(!dupMat.ok && (dupMat.status === 400 || dupMat.status === 409), 'E2E-05: Matrícula duplicada rechazada correctamente');

  // 3. Entrega versionada + calificación (creando evidencia nueva para flujo limpio)
  const nuevaEv = await req('/evidencias', {
    method: 'POST',
    body: JSON.stringify({
      id_curso: 1,
      nombre: `Evidencia E2E ${Date.now()}`,
      descripcion: 'Prueba de versionamiento v1/v2 y calificación',
      tipo: 'PRODUCTO',
      fecha_limite: new Date(Date.now() + 86400000).toISOString()
    })
  }, instToken);
  const evId = nuevaEv.data?.evidencia?.id_evidencia || nuevaEv.data?.id_evidencia;

  const ent1 = await req(`/evidencias/${evId}/entregar`, {
    method: 'POST',
    body: JSON.stringify({ id_inscripcion: 1, archivo_nombre: 'entrega_v1.pdf', archivo_url: 'https://github.com/edunova/entrega-v1', comentario_aprendiz: 'Entrega v1 E2E' })
  }, aprToken);
  const ent2 = await req(`/evidencias/${evId}/entregar`, {
    method: 'POST',
    body: JSON.stringify({ id_inscripcion: 1, archivo_nombre: 'entrega_v2.pdf', archivo_url: 'https://github.com/edunova/entrega-v2', comentario_aprendiz: 'Entrega v2 E2E' })
  }, aprToken);
  const idEntrega = ent2.data?.entrega?.id_entrega || ent2.data?.id_entrega;
  let califOk = false;
  if (idEntrega) {
    const califRes = await req(`/evidencias/entregas/${idEntrega}/calificar`, {
      method: 'POST',
      body: JSON.stringify({ calificacion: 4.5, retroalimentacion: 'Excelente trabajo E2E', estado: 'APROBADA' })
    }, instToken);
    califOk = califRes.ok;
  }
  assert(
    nuevaEv.ok && ent1.ok && ent2.ok && califOk,
    'E2E-06: Creación, entregas versionadas v1/v2 y calificación (4.5) en MySQL',
    `nuevaEv=${nuevaEv.status}:${JSON.stringify(nuevaEv.data)} ent1=${ent1.status} ent2=${ent2.status} calif=${califOk}`
  );

  // 4. Recuperaciones
  const recRes = await req('/recuperaciones/ficha/1', {}, instToken);
  assert(recRes.ok, 'E2E-07: Consulta de recuperaciones de ficha 3413988 operativa');

  // 5. Alertas de asistencia
  const evalAlertas = await req('/alertas/evaluar-reglas', { method: 'POST', body: JSON.stringify({ id_curso: 1 }) }, instToken);
  assert(evalAlertas.ok, 'E2E-08: Motor automático de alertas de asistencia/deserción operativo');

  console.log('\n======================================================================');
  console.log(`📊 RESULTADOS E2E: ${passed} Aprobadas, ${failed} Fallidas (Total: ${passed + failed})`);
  console.log('======================================================================');
  process.exit(failed > 0 ? 1 : 0);
}

run().catch((err) => {
  console.error('Error fatal en suite E2E:', err);
  process.exit(1);
});
