const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// 1. Reporte consolidado individual para el aprendiz (soporta id_inscripcion='me' o ?id_usuario=...)
exports.getReporteAprendiz = async (req, res) => {
  try {
    const { id_inscripcion } = req.params;
    const { id_usuario, solicitante } = req.query;

    let inscripcion = null;
    const targetUserId = id_usuario ? Number(id_usuario) : (req.user?.id_usuario ? Number(req.user.id_usuario) : null);

    if (id_inscripcion === 'me' || id_usuario) {
      if (targetUserId) {
        inscripcion = await prisma.inscripcion.findFirst({
          where: { aprendiz: { id_usuario: targetUserId } },
          include: {
            aprendiz: { include: { usuario: true } },
            curso: { include: { programa: true } },
            seguimientos: { include: { competencia: true } },
            calificaciones: { include: { evidencia: true } },
            registrosAsistencia: { include: { sesion: true } },
            recuperaciones: { include: { rap: { include: { competencia: true } } } }
          },
          orderBy: { id_inscripcion: 'desc' }
        });
      }

      if (!inscripcion && targetUserId) {
        const u = await prisma.usuario.findUnique({
          where: { id_usuario: targetUserId },
          include: { aprendiz: true }
        });
        if (u) {
          return res.json({
            encabezado: {
              institucion: 'SERVICIO NACIONAL DE APRENDIZAJE - SENA',
              centro: 'Centro de Formación Industrial - Regional Huila (Neiva)',
              sistema: 'EDUNOVA Academic Management System',
              fechaGeneracion: new Date().toISOString(),
              usuarioSolicitante: solicitante || `${u.nombre} ${u.apellido}`
            },
            aprendiz: {
              nombre: `${u.nombre} ${u.apellido}`,
              documento: u.aprendiz?.documento || 'No registrado',
              correo: u.correo,
              programa: 'Sin programa matriculado aún',
              ficha: 'Sin ficha asignada'
            },
            resumen: {
              porcentajeCompetencias: 0,
              competenciasAprobadas: 0,
              totalCompetencias: 0,
              porcentajeAsistencia: 100,
              totalSesiones: 0,
              recuperacionesActivas: 0
            },
            competencias: [],
            calificaciones: [],
            asistencias: [],
            recuperaciones: []
          });
        }
      }
    } else {
      inscripcion = await prisma.inscripcion.findUnique({
        where: { id_inscripcion: Number(id_inscripcion) },
        include: {
          aprendiz: { include: { usuario: true } },
          curso: { include: { programa: true } },
          seguimientos: { include: { competencia: true } },
          calificaciones: { include: { evidencia: true } },
          registrosAsistencia: { include: { sesion: true } },
          recuperaciones: { include: { rap: { include: { competencia: true } } } }
        }
      });
    }

    if (!inscripcion) {
      return res.status(404).json({ message: 'Inscripción no encontrada' });
    }

    // Cálculos
    const totalCompetencias = inscripcion.seguimientos.length;
    const competenciasAprobadas = inscripcion.seguimientos.filter(s => s.estado === 'APROBADA').length;
    const porcentajeCompetencias = totalCompetencias > 0 ? ((competenciasAprobadas / totalCompetencias) * 100).toFixed(1) : 0;

    const totalSesiones = inscripcion.registrosAsistencia.length;
    const asistenciasValidas = inscripcion.registrosAsistencia.filter(r => r.estado === 'ASISTIO' || r.estado === 'JUSTIFICADA').length;
    const porcentajeAsistencia = totalSesiones > 0 ? ((asistenciasValidas / totalSesiones) * 100).toFixed(1) : 100;

    res.json({
      encabezado: {
        institucion: 'SERVICIO NACIONAL DE APRENDIZAJE - SENA',
        centro: 'Centro de Formación Industrial - Regional Huila (Neiva)',
        sistema: 'EDUNOVA Academic Management System',
        fechaGeneracion: new Date().toISOString(),
        usuarioSolicitante: solicitante || (req.user ? `${req.user.nombre}` : `${inscripcion.aprendiz.usuario.nombre} ${inscripcion.aprendiz.usuario.apellido}`)
      },
      aprendiz: {
        nombre: `${inscripcion.aprendiz.usuario.nombre} ${inscripcion.aprendiz.usuario.apellido}`,
        documento: inscripcion.aprendiz.documento,
        correo: inscripcion.aprendiz.usuario.correo,
        programa: inscripcion.curso.programa.nombre,
        ficha: inscripcion.curso.nombre
      },
      resumen: {
        porcentajeCompetencias: Number(porcentajeCompetencias),
        competenciasAprobadas,
        totalCompetencias,
        porcentajeAsistencia: Number(porcentajeAsistencia),
        totalSesiones,
        recuperacionesActivas: inscripcion.recuperaciones.filter(r => r.estado !== 'SUPERADA').length
      },
      competencias: inscripcion.seguimientos.map(s => ({
        codigo: s.competencia.codigo,
        nombre: s.competencia.nombre,
        estado: s.estado,
        avance: `${s.porcentaje_avance}%`,
        observaciones: s.observaciones
      })),
      calificaciones: inscripcion.calificaciones.map(c => ({
        evidencia: c.evidencia.nombre,
        porcentaje: `${c.evidencia.porcentaje}%`,
        nota: Number(c.nota),
        estado: Number(c.nota) >= 3.5 ? 'APROBADO' : 'DEFICIENTE',
        observacion: c.observacion
      })),
      asistencias: inscripcion.registrosAsistencia.map(r => ({
        fecha: r.sesion.fecha,
        tema: r.sesion.tema,
        estado: r.estado,
        observacion: r.observacion
      })),
      recuperaciones: inscripcion.recuperaciones.map(rec => ({
        competencia: rec.rap.competencia.nombre,
        actividad: rec.actividad_refuerzo,
        fechaLimite: rec.fecha_limite,
        estado: rec.estado,
        nota: rec.calificacion ? Number(rec.calificacion) : null
      }))
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al generar reporte de aprendiz', error: error.message });
  }
};

// 2. Reporte consolidado de la Ficha / Tecnólogo para administradores e instructores
exports.getReporteFicha = async (req, res) => {
  try {
    const { id_curso } = req.params;
    const { id_programa, solicitante } = req.query;

    const whereInscripcion = { estado: 'ACTIVO' };
    if (id_curso && id_curso !== 'all') {
      whereInscripcion.id_curso = Number(id_curso);
    } else if (id_programa && id_programa !== 'all') {
      whereInscripcion.curso = { id_programa: Number(id_programa) };
    }

    const inscripciones = await prisma.inscripcion.findMany({
      where: whereInscripcion,
      include: {
        aprendiz: { include: { usuario: true } },
        curso: {
          include: {
            programa: true,
            instructores: { include: { instructor: { include: { usuario: true } } } }
          }
        },
        seguimientos: true,
        calificaciones: true,
        registrosAsistencia: true,
        recuperaciones: true
      },
      orderBy: [{ id_curso: 'asc' }, { id_inscripcion: 'asc' }]
    });

    let fichaNombre = 'Todas las Fichas';
    let programaNombre = 'Todos los Programas / Tecnólogos';
    const instructoresSet = new Set();

    if (id_curso && id_curso !== 'all') {
      const c = await prisma.curso.findUnique({
        where: { id_curso: Number(id_curso) },
        include: { programa: true, instructores: { include: { instructor: { include: { usuario: true } } } } }
      });
      if (!c) return res.status(404).json({ message: 'Ficha no encontrada' });
      fichaNombre = c.nombre;
      programaNombre = c.programa?.nombre || programaNombre;
      c.instructores.forEach(ci => instructoresSet.add(`${ci.instructor.usuario.nombre} ${ci.instructor.usuario.apellido}`));
    } else if (id_programa && id_programa !== 'all') {
      const p = await prisma.programa.findUnique({ where: { id_programa: Number(id_programa) } });
      if (p) programaNombre = p.nombre;
    }

    const aprendices = inscripciones.map(i => {
      const segs = i.seguimientos;
      const aprobadas = segs.filter(s => s.estado === 'APROBADA').length;
      const pctComp = segs.length > 0 ? ((aprobadas / segs.length) * 100).toFixed(1) : 0;

      const regs = i.registrosAsistencia;
      const asistidas = regs.filter(r => r.estado === 'ASISTIO' || r.estado === 'JUSTIFICADA').length;
      const pctAsis = regs.length > 0 ? ((asistidas / regs.length) * 100).toFixed(1) : 100;

      const recuperacionesPendientes = i.recuperaciones.filter(r => r.estado !== 'SUPERADA').length;

      i.curso?.instructores?.forEach(ci => instructoresSet.add(`${ci.instructor.usuario.nombre} ${ci.instructor.usuario.apellido}`));

      return {
        id_inscripcion: i.id_inscripcion,
        documento: i.aprendiz.documento,
        nombre: `${i.aprendiz.usuario.nombre} ${i.aprendiz.usuario.apellido}`,
        correo: i.aprendiz.usuario.correo,
        ficha: i.curso?.nombre || 'Sin ficha',
        programa: i.curso?.programa?.nombre || 'Sin programa',
        porcentajeCompetencias: Number(pctComp),
        competenciasAprobadas: `${aprobadas}/${segs.length}`,
        porcentajeAsistencia: Number(pctAsis),
        recuperacionesPendientes,
        estadoGeneral: (Number(pctComp) >= 80 && Number(pctAsis) >= 85) ? 'SOBRESALIENTE' : 'EN_SEGUIMIENTO'
      };
    });

    res.json({
      encabezado: {
        institucion: 'SENA REGIONAL HUILA - CENTRO DE FORMACIÓN INDUSTRIAL',
        ficha: fichaNombre,
        programa: programaNombre,
        instructores: instructoresSet.size > 0 ? Array.from(instructoresSet) : ['Equipo Docente SENA'],
        usuarioSolicitante: solicitante || (req.user ? req.user.nombre : 'Coordinación Académica'),
        totalAprendices: aprendices.length,
        fechaGeneracion: new Date().toISOString()
      },
      aprendices
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al generar reporte de la ficha', error: error.message });
  }
};

// 3. Exportación oficial a Excel (formato CSV con BOM UTF-8 compatible con Excel)
exports.exportarExcel = async (req, res) => {
  try {
    const { id_curso, id_programa, solicitante } = req.query;

    const whereInscripcion = { estado: 'ACTIVO' };
    if (id_curso && id_curso !== 'all') {
      whereInscripcion.id_curso = Number(id_curso);
    } else if (id_programa && id_programa !== 'all') {
      whereInscripcion.curso = { id_programa: Number(id_programa) };
    }

    const inscripciones = await prisma.inscripcion.findMany({
      where: whereInscripcion,
      include: {
        aprendiz: { include: { usuario: true } },
        curso: { include: { programa: true } },
        seguimientos: true,
        registrosAsistencia: true,
        calificaciones: true
      },
      orderBy: [{ id_curso: 'asc' }, { id_inscripcion: 'asc' }]
    });

    const nombreGenerador = solicitante || (req.user ? req.user.nombre : 'Coordinacion Academica');

    let csv = '\uFEFF';
    csv += 'REPORTE ACADEMICO OFICIAL SENA - EDUNOVA SYSTEM\n';
    csv += `Fecha de Generacion:;${new Date().toLocaleString()}\n`;
    csv += `Generado por:;${nombreGenerador}\n\n`;
    csv += 'Documento;Aprendiz;Correo;Ficha;Programa / Tecnologo;Competencias Aprobadas;% Avance Competencias;% Asistencia;Estado General\n';

    inscripciones.forEach(i => {
      const totalSeg = i.seguimientos.length;
      const aprobadas = i.seguimientos.filter(s => s.estado === 'APROBADA').length;
      const pctComp = totalSeg > 0 ? ((aprobadas / totalSeg) * 100).toFixed(1) : '0';

      const totalAsis = i.registrosAsistencia.length;
      const validas = i.registrosAsistencia.filter(r => r.estado === 'ASISTIO' || r.estado === 'JUSTIFICADA').length;
      const pctAsis = totalAsis > 0 ? ((validas / totalAsis) * 100).toFixed(1) : '100';

      const estado = (Number(pctComp) >= 80 && Number(pctAsis) >= 85) ? 'SOBRESALIENTE' : 'EN_SEGUIMIENTO';

      csv += `"${i.aprendiz.documento}";"${i.aprendiz.usuario.nombre} ${i.aprendiz.usuario.apellido}";"${i.aprendiz.usuario.correo}";"${i.curso?.nombre || ''}";"${i.curso?.programa?.nombre || ''}";"${aprobadas}/${totalSeg}";"${pctComp}%";"${pctAsis}%";"${estado}"\n`;
    });

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="EDUNOVA_Reporte_${id_curso || 'General'}_${Date.now()}.csv"`);
    res.send(csv);
  } catch (error) {
    res.status(500).json({ message: 'Error al exportar reporte a Excel', error: error.message });
  }
};

// =========================================================================
// REPORTES INDIVIDUALES DEL INSTRUCTOR HACIA ESTUDIANTES (REQ. 4)
// =========================================================================

// 4. Listar reportes de instructor (Instructor ve sus emitidos o por aprendiz; Aprendiz ve los suyos)
exports.getReportesInstructor = async (req, res) => {
  try {
    const { id_aprendiz } = req.query;
    const where = { eliminado_en: null };

    if (req.user?.rol === 'APRENDIZ') {
      const aprendiz = await prisma.aprendiz.findUnique({ where: { id_usuario: req.user.id_usuario } });
      if (!aprendiz) return res.json([]);
      where.id_aprendiz = aprendiz.id_aprendiz;
    } else if (id_aprendiz) {
      where.id_aprendiz = Number(id_aprendiz);
    }

    const reportes = await prisma.reporteInstructor.findMany({
      where,
      include: {
        aprendiz: { include: { usuario: { select: { id_usuario: true, nombre: true, apellido: true, correo: true } } } },
        instructor: { include: { usuario: { select: { id_usuario: true, nombre: true, apellido: true, correo: true } } } }
      },
      orderBy: { fecha_creacion: 'desc' }
    });

    res.json(reportes);
  } catch (error) {
    res.status(500).json({ message: 'Error al consultar reportes del instructor', error: error.message });
  }
};

// 5. Crear y enviar reporte individual a un estudiante (Manual o IA) + Notificación
exports.crearReporteInstructor = async (req, res) => {
  try {
    const { id_aprendiz, titulo, contenido, recomendaciones, tipo, calificacion_general } = req.body;
    if (!id_aprendiz || !titulo || !contenido) {
      return res.status(400).json({ message: 'Aprendiz, título y contenido son obligatorios' });
    }

    let instructor = await prisma.instructor.findUnique({ where: { id_usuario: req.user.id_usuario } });
    if (!instructor) {
      // Si es ADMIN, usar el primer instructor o crear referencia
      instructor = await prisma.instructor.findFirst();
    }
    if (!instructor) {
      return res.status(400).json({ message: 'No se encontró un perfil de instructor asociado' });
    }

    const nuevo = await prisma.reporteInstructor.create({
      data: {
        id_aprendiz: Number(id_aprendiz),
        id_instructor: instructor.id_instructor,
        titulo: titulo.trim(),
        contenido: contenido.trim(),
        recomendaciones: recomendaciones || '',
        tipo: tipo || 'MANUAL',
        calificacion_general: calificacion_general || null
      },
      include: {
        aprendiz: { include: { usuario: true } },
        instructor: { include: { usuario: true } }
      }
    });

    const NotificationService = require('../services/notification.service');
    await NotificationService.notificarUsuario(
      nuevo.aprendiz.id_usuario,
      `Nuevo Informe del Instructor: ${nuevo.titulo}`,
      `${nuevo.instructor.usuario.nombre} ${nuevo.instructor.usuario.apellido} te ha enviado un reporte académico individual.`,
      'REPORTE',
      '/dashboard?tab=perfil360&subtab=reportes'
    );

    res.status(201).json({ message: 'Reporte enviado al estudiante exitosamente', reporte: nuevo });
  } catch (error) {
    res.status(500).json({ message: 'Error al crear reporte del instructor', error: error.message });
  }
};

// 6. Editar reporte individual
exports.actualizarReporteInstructor = async (req, res) => {
  try {
    const { id } = req.params;
    const { titulo, contenido, recomendaciones, calificacion_general } = req.body;
    const actualizado = await prisma.reporteInstructor.update({
      where: { id_reporte: Number(id) },
      data: {
        ...(titulo && { titulo: titulo.trim() }),
        ...(contenido && { contenido: contenido.trim() }),
        ...(recomendaciones !== undefined && { recomendaciones }),
        ...(calificacion_general !== undefined && { calificacion_general })
      }
    });
    res.json({ message: 'Reporte actualizado exitosamente', reporte: actualizado });
  } catch (error) {
    res.status(500).json({ message: 'Error al actualizar reporte', error: error.message });
  }
};

// 7. Marcar reporte como leído por el estudiante
exports.marcarReporteLeido = async (req, res) => {
  try {
    const { id } = req.params;
    const reporte = await prisma.reporteInstructor.update({
      where: { id_reporte: Number(id) },
      data: { leido: true }
    });
    res.json({ message: 'Reporte marcado como leído', reporte });
  } catch (error) {
    res.status(500).json({ message: 'Error al marcar reporte', error: error.message });
  }
};

// 8. Eliminación lógica de reporte
exports.eliminarReporteInstructor = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.reporteInstructor.update({
      where: { id_reporte: Number(id) },
      data: { eliminado_en: new Date() }
    });
    res.json({ message: 'Reporte eliminado lógicamente' });
  } catch (error) {
    res.status(500).json({ message: 'Error al eliminar reporte', error: error.message });
  }
};

// 9. Exportar reportes de instructor a CSV/Excel
exports.exportarReportesInstructorExcel = async (req, res) => {
  try {
    const where = { eliminado_en: null };
    if (req.user?.rol === 'APRENDIZ') {
      const aprendiz = await prisma.aprendiz.findUnique({ where: { id_usuario: req.user.id_usuario } });
      if (aprendiz) where.id_aprendiz = aprendiz.id_aprendiz;
    } else if (req.query.id_aprendiz) {
      where.id_aprendiz = Number(req.query.id_aprendiz);
    }

    const reportes = await prisma.reporteInstructor.findMany({
      where,
      include: {
        aprendiz: { include: { usuario: true } },
        instructor: { include: { usuario: true } }
      },
      orderBy: { fecha_creacion: 'desc' }
    });

    let csv = '\uFEFF';
    csv += 'MIS REPORTES E INFORMES DEL INSTRUCTOR - EDUNOVA\n';
    csv += 'Fecha;Estudiante;Instructor;Tipo;Titulo;Contenido;Recomendaciones;Valoracion\n';
    reportes.forEach(r => {
      csv += `"${new Date(r.fecha_creacion).toLocaleDateString()}";"${r.aprendiz.usuario.nombre} ${r.aprendiz.usuario.apellido}";"${r.instructor.usuario.nombre} ${r.instructor.usuario.apellido}";"${r.tipo}";"${r.titulo}";"${(r.contenido || '').replace(/"/g, '""')}";"${(r.recomendaciones || '').replace(/"/g, '""')}";"${r.calificacion_general || ''}"\n`;
    });

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="EDUNOVA_Mis_Reportes_${Date.now()}.csv"`);
    res.send(csv);
  } catch (error) {
    res.status(500).json({ message: 'Error al exportar reportes', error: error.message });
  }
};

