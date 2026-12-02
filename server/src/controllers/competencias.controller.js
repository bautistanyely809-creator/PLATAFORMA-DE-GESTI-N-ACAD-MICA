const { PrismaClient } = require('@prisma/client');
const NotificationService = require('../services/notification.service');
const prisma = new PrismaClient();

// 1. Obtener competencias por programa de formación
exports.getCompetenciasPorPrograma = async (req, res) => {
  try {
    const { id_programa } = req.params;
    const competencias = await prisma.competencia.findMany({
      where: { id_programa: Number(id_programa), eliminado_en: null },
      include: {
        resultados: { where: { eliminado_en: null } },
        programa: { select: { nombre: true, codigo: true } }
      },
      orderBy: { id_competencia: 'asc' }
    });
    res.json(competencias);
  } catch (error) {
    res.status(500).json({ message: 'Error al consultar competencias del programa', error: error.message });
  }
};

// 2. Obtener seguimiento de competencias de un aprendiz
exports.getSeguimientoAprendiz = async (req, res) => {
  try {
    const { id_inscripcion } = req.params;

    const seguimientos = await prisma.seguimientoCompetencia.findMany({
      where: { id_inscripcion: Number(id_inscripcion) },
      include: {
        competencia: {
          include: {
            resultados: true,
            programa: { select: { nombre: true, codigo: true } }
          }
        },
        instructor: {
          include: { usuario: { select: { nombre: true, apellido: true } } }
        },
        historial: {
          orderBy: { fecha: 'desc' }
        }
      }
    });

    // Calcular indicador global
    const total = seguimientos.length;
    const aprobadas = seguimientos.filter(s => s.estado === 'APROBADA').length;
    const porcentajeGlobal = total > 0 ? ((aprobadas / total) * 100).toFixed(1) : 0;

    res.json({
      resumen: {
        totalCompetencias: total,
        aprobadas,
        enDesarrollo: seguimientos.filter(s => s.estado === 'EN_DESARROLLO').length,
        requiereRefuerzo: seguimientos.filter(s => s.estado === 'REQUIERE_REFUERZO').length,
        porcentajeGlobal: Number(porcentajeGlobal)
      },
      seguimientos
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al consultar seguimiento del aprendiz', error: error.message });
  }
};

// 3. Obtener seguimiento grupal por Ficha / Curso
exports.getSeguimientoFicha = async (req, res) => {
  try {
    const { id_curso } = req.params;

    const inscripciones = await prisma.inscripcion.findMany({
      where: { id_curso: Number(id_curso), estado: 'ACTIVO' },
      include: {
        aprendiz: {
          include: {
            usuario: { select: { nombre: true, apellido: true, correo: true } }
          }
        },
        seguimientos: {
          include: {
            competencia: true,
            historial: { take: 1, orderBy: { fecha: 'desc' } }
          }
        }
      }
    });

    res.json(inscripciones);
  } catch (error) {
    res.status(500).json({ message: 'Error al consultar seguimiento de la ficha', error: error.message });
  }
};

// 4. Evaluar competencia y registrar cambio de estado con historial
exports.evaluarCompetencia = async (req, res) => {
  try {
    const { id_seguimiento, estado_nuevo, porcentaje_avance, observaciones } = req.body;
    const id_usuario = req.user ? req.user.id_usuario : null;
    const evaluadorNombre = req.user ? req.user.nombre : 'Instructor Titular';

    // Obtener seguimiento actual
    const seguimientoActual = await prisma.seguimientoCompetencia.findUnique({
      where: { id_seguimiento: Number(id_seguimiento) },
      include: {
        inscripcion: {
          include: { aprendiz: { include: { usuario: true } } }
        },
        competencia: true
      }
    });

    if (!seguimientoActual) {
      return res.status(404).json({ message: 'Registro de seguimiento no encontrado' });
    }

    // HU-13: Exigir observaciones pedagógicas obligatorias cuando el juicio sea NO_APROBADO o REQUIERE_REFUERZO
    if ((estado_nuevo === 'NO_APROBADO' || estado_nuevo === 'REQUIERE_REFUERZO') && (!observaciones || !observaciones.trim())) {
      return res.status(400).json({
        message: 'La observación pedagógica es obligatoria cuando la competencia no es aprobada o requiere refuerzo.'
      });
    }

    const estadoAnterior = seguimientoActual.estado;

    // Actualización con transacción
    const [seguimientoActualizado] = await prisma.$transaction([
      prisma.seguimientoCompetencia.update({
        where: { id_seguimiento: Number(id_seguimiento) },
        data: {
          estado: estado_nuevo,
          porcentaje_avance: porcentaje_avance !== undefined ? porcentaje_avance : seguimientoActual.porcentaje_avance,
          observaciones,
          fecha_evaluacion: new Date()
        }
      }),
      prisma.historialSeguimiento.create({
        data: {
          id_seguimiento: Number(id_seguimiento),
          estado_anterior: estadoAnterior,
          estado_nuevo,
          motivo: observaciones || 'Evaluación periódica de competencias',
          usuario_responsable: evaluadorNombre
        }
      })
    ]);

    // Generar notificación si la competencia fue aprobada o si requiere refuerzo
    const idUsuarioAprendiz = seguimientoActual.inscripcion.aprendiz.id_usuario;
    if (estado_nuevo === 'APROBADA') {
      await NotificationService.notificarUsuario(
        idUsuarioAprendiz,
        '¡Competencia Aprobada!',
        `Has acreditado satisfactoriamente la competencia "${seguimientoActual.competencia.nombre}".`,
        'COMPETENCIA',
        '/dashboard?tab=competencias'
      );
    } else if (estado_nuevo === 'REQUIERE_REFUERZO') {
      await NotificationService.notificarUsuario(
        idUsuarioAprendiz,
        'Atención: Plan de Refuerzo Requerido',
        `La competencia "${seguimientoActual.competencia.nombre}" requiere plan de mejoramiento académico.`,
        'RECUPERACION',
        '/dashboard?tab=recuperaciones'
      );
    }

    // Auditoría
    await NotificationService.registrarAuditoria(
      id_usuario,
      'EVALUAR_COMPETENCIA',
      'COMPETENCIAS',
      `Cambio de estado ${estadoAnterior} -> ${estado_nuevo} para competencia ID ${seguimientoActual.id_competencia}`
    );

    res.json({
      message: 'Competencia evaluada y registrada exitosamente.',
      seguimiento: seguimientoActualizado
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al evaluar la competencia', error: error.message });
  }
};

// 5. Crear nueva competencia
exports.crearCompetencia = async (req, res) => {
  try {
    const { id_programa, codigo, nombre, descripcion, horas_duracion } = req.body;
    if (!id_programa || !codigo || !nombre) {
      return res.status(400).json({ message: 'Programa, código y nombre son obligatorios' });
    }
    const nueva = await prisma.competencia.create({
      data: {
        id_programa: Number(id_programa),
        codigo: codigo.trim(),
        nombre: nombre.trim(),
        descripcion: descripcion || '',
        horas_duracion: horas_duracion ? Number(horas_duracion) : 120
      },
      include: { resultados: true }
    });
    res.status(201).json({ message: 'Competencia creada exitosamente', competencia: nueva });
  } catch (error) {
    res.status(500).json({ message: 'Error al crear la competencia', error: error.message });
  }
};

// 6. Editar competencia
exports.actualizarCompetencia = async (req, res) => {
  try {
    const { id } = req.params;
    const { codigo, nombre, descripcion, horas_duracion } = req.body;
    const actualizada = await prisma.competencia.update({
      where: { id_competencia: Number(id) },
      data: {
        ...(codigo && { codigo: codigo.trim() }),
        ...(nombre && { nombre: nombre.trim() }),
        ...(descripcion !== undefined && { descripcion }),
        ...(horas_duracion !== undefined && { horas_duracion: Number(horas_duracion) })
      },
      include: { resultados: { where: { eliminado_en: null } } }
    });
    res.json({ message: 'Competencia actualizada exitosamente', competencia: actualizada });
  } catch (error) {
    res.status(500).json({ message: 'Error al actualizar la competencia', error: error.message });
  }
};

// 7. Eliminación lógica de competencia
exports.eliminarCompetencia = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.competencia.update({
      where: { id_competencia: Number(id) },
      data: { eliminado_en: new Date() }
    });
    res.json({ message: 'Competencia archivada correctamente (eliminación lógica)' });
  } catch (error) {
    res.status(500).json({ message: 'Error al eliminar competencia', error: error.message });
  }
};

// 8. Crear RAP
exports.crearRap = async (req, res) => {
  try {
    const { id } = req.params;
    const { codigo, descripcion } = req.body;
    if (!codigo || !descripcion) {
      return res.status(400).json({ message: 'Código y descripción del RAP son obligatorios' });
    }
    const rap = await prisma.resultadoAprendizaje.create({
      data: {
        id_competencia: Number(id),
        codigo: codigo.trim(),
        descripcion: descripcion.trim()
      }
    });
    res.status(201).json({ message: 'RAP creado exitosamente', rap });
  } catch (error) {
    res.status(500).json({ message: 'Error al crear RAP', error: error.message });
  }
};

// 9. Editar RAP
exports.actualizarRap = async (req, res) => {
  try {
    const { id_rap } = req.params;
    const { codigo, descripcion } = req.body;
    const rap = await prisma.resultadoAprendizaje.update({
      where: { id_rap: Number(id_rap) },
      data: {
        ...(codigo && { codigo: codigo.trim() }),
        ...(descripcion && { descripcion: descripcion.trim() })
      }
    });
    res.json({ message: 'RAP actualizado exitosamente', rap });
  } catch (error) {
    res.status(500).json({ message: 'Error al actualizar RAP', error: error.message });
  }
};

// 10. Eliminación lógica de RAP
exports.eliminarRap = async (req, res) => {
  try {
    const { id_rap } = req.params;
    await prisma.resultadoAprendizaje.update({
      where: { id_rap: Number(id_rap) },
      data: { eliminado_en: new Date() }
    });
    res.json({ message: 'RAP eliminado lógicamente' });
  } catch (error) {
    res.status(500).json({ message: 'Error al eliminar RAP', error: error.message });
  }
};

