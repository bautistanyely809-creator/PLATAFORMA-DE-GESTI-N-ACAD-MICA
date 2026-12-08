const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');
const NotificationService = require('../services/notification.service');
const prisma = new PrismaClient();

function saveUploadedBase64File(archivo_nombre, archivo_base64, prefix = 'evidencia') {
  if (!archivo_base64 || !archivo_nombre) return null;
  const uploadDir = path.join(__dirname, '../../uploads/evidencias');
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }
  const safeName = archivo_nombre.replace(/[^a-zA-Z0-9._-]/g, '_');
  const fileName = `${prefix}_${Date.now()}_${safeName}`;
  const base64Data = archivo_base64.includes(',') ? archivo_base64.split(',')[1] : archivo_base64;
  fs.writeFileSync(path.join(uploadDir, fileName), Buffer.from(base64Data, 'base64'));
  return `/uploads/evidencias/${fileName}`;
}

// 1. Listar evidencias de un curso/ficha con entregas y RAP
exports.getEvidenciasPorCurso = async (req, res) => {
  try {
    const { id_curso } = req.params;
    const { estado } = req.query;

    const estadosEntrega = ['ENTREGADA', 'EN_REVISION', 'APROBADA', 'REQUIERE_CORRECCION', 'NO_APROBADA'];
    const filtrarPorEntrega = estado && estadosEntrega.includes(estado);

    const where = { id_curso: Number(id_curso), eliminado_en: null };
    if (estado && !filtrarPorEntrega) where.estado = estado;

    const evidencias = await prisma.evidencia.findMany({
      where,
      include: {
        rap: {
          include: { competencia: { select: { codigo: true, nombre: true } } }
        },
        entregas: {
          ...(filtrarPorEntrega ? { where: { estado } } : {}),
          include: {
            inscripcion: {
              include: { aprendiz: { include: { usuario: { select: { nombre: true, apellido: true } } } } }
            }
          },
          orderBy: { version: 'desc' }
        }
      },
      orderBy: { fecha_creacion: 'desc' }
    });

    if (filtrarPorEntrega) {
      return res.json(evidencias.filter(ev => ev.entregas && ev.entregas.length > 0));
    }

    res.json(evidencias);
  } catch (error) {
    res.status(500).json({ message: 'Error al consultar evidencias', error: error.message });
  }
};

// 2. Crear y publicar nueva evidencia por el instructor
exports.crearEvidencia = async (req, res) => {
  try {
    const { id_curso, id_rap, nombre, descripcion, instrucciones, porcentaje, fecha_limite, estado } = req.body;
    const id_usuario = req.user ? req.user.id_usuario : null;

    if (!id_curso || !nombre) {
      return res.status(400).json({ message: 'El curso y el nombre de la evidencia son obligatorios' });
    }

    // HU-15: Validar ponderación entre 1% y 100%
    if (porcentaje !== undefined && (Number(porcentaje) < 1 || Number(porcentaje) > 100)) {
      return res.status(400).json({ message: 'La ponderación de la evidencia debe estar comprendida entre 1% y 100%.' });
    }

    // HU-15: Validar que la fecha límite sea a futuro
    if (fecha_limite && new Date(fecha_limite) <= new Date()) {
      return res.status(400).json({ message: 'La fecha límite de entrega debe ser posterior a la fecha y hora actual.' });
    }

    const nuevaEvidencia = await prisma.evidencia.create({
      data: {
        id_curso: Number(id_curso),
        id_rap: id_rap ? Number(id_rap) : null,
        nombre,
        descripcion,
        instrucciones,
        porcentaje: porcentaje ? Number(porcentaje) : 100.00,
        fecha_limite: fecha_limite ? new Date(fecha_limite) : null,
        estado: estado || 'PUBLICADA'
      }
    });

    // Notificar a toda la ficha si fue publicada
    if (nuevaEvidencia.estado === 'PUBLICADA') {
      await NotificationService.notificarFicha(
        id_curso,
        'Nueva Evidencia Publicada',
        `Se ha publicado la actividad "${nombre}". Fecha límite: ${fecha_limite ? new Date(fecha_limite).toLocaleDateString() : 'Sin definir'}.`,
        'EVIDENCIA',
        '/dashboard?tab=evidencias'
      );
    }

    // Auditoría
    await NotificationService.registrarAuditoria(
      id_usuario,
      'CREAR_EVIDENCIA',
      'EVIDENCIAS',
      `Evidencia creada: ${nombre} para el curso ID ${id_curso}`
    );

    res.status(201).json({
      message: 'Evidencia creada y publicada exitosamente',
      evidencia: nuevaEvidencia
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al crear la evidencia', error: error.message });
  }
};

// 3. Entregar evidencia con soporte de versionamiento
exports.entregarEvidencia = async (req, res) => {
  try {
    const { id_evidencia } = req.params;
    const { id_inscripcion, archivo_nombre, archivo_url, archivo_base64, comentario_aprendiz } = req.body;

    if (!id_inscripcion) {
      return res.status(400).json({ message: 'La inscripción del aprendiz es obligatoria' });
    }

    // HU-16: Bloqueo de extensiones peligrosas y validación de seguridad
    const archivoStr = archivo_nombre || archivo_url || '';
    const extension = archivoStr.includes('.') ? archivoStr.split('.').pop().toLowerCase() : '';
    const extensionesProhibidas = ['exe', 'bat', 'cmd', 'sh', 'php', 'vbs', 'msi', 'ps1', 'scr'];
    if (extension && extensionesProhibidas.includes(extension)) {
      return res.status(400).json({
        message: 'Archivo rechazado: La extensión .' + extension + ' no está permitida por políticas de seguridad.'
      });
    }

    // Obtener evidencia para verificar fecha límite
    const evidenciaObj = await prisma.evidencia.findUnique({
      where: { id_evidencia: Number(id_evidencia) }
    });
    if (!evidenciaObj || evidenciaObj.eliminado_en) {
      return res.status(404).json({ message: 'La evidencia solicitada no existe' });
    }

    const estadoInicial = 'ENTREGADA';

    // Verificar si ya existen entregas previas para calcular la versión
    const entregasPrevias = await prisma.entregaEvidencia.findMany({
      where: {
        id_evidencia: Number(id_evidencia),
        id_inscripcion: Number(id_inscripcion)
      },
      orderBy: { version: 'desc' }
    });

    const ultimaEntrega = entregasPrevias[0];
    let nuevaVersion = 1;

    if (ultimaEntrega) {
      if (ultimaEntrega.estado === 'APROBADA') {
        return res.status(400).json({
          message: 'Esta evidencia ya fue evaluada y APROBADA. No se requieren entregas adicionales.'
        });
      }
      nuevaVersion = ultimaEntrega.version + 1;
    }

    const savedFileUrl = saveUploadedBase64File(archivo_nombre, archivo_base64, `ev_${id_evidencia}_v${nuevaVersion}`);

    const entrega = await prisma.entregaEvidencia.create({
      data: {
        id_evidencia: Number(id_evidencia),
        id_inscripcion: Number(id_inscripcion),
        version: nuevaVersion,
        archivo_nombre: archivo_nombre || (archivo_url ? 'Enlace externo' : `Entrega_v${nuevaVersion}_Evidencia_${id_evidencia}`),
        archivo_url: savedFileUrl || archivo_url || null,
        archivo_base64: archivo_base64 || null,
        comentario_aprendiz,
        estado: estadoInicial,
        fecha_entrega: new Date()
      },
      include: {
        evidencia: true,
        inscripcion: {
          include: { aprendiz: { include: { usuario: true } } }
        }
      }
    });

    // Notificar a instructores asignados al curso
    const cursoInstructores = await prisma.cursoInstructor.findMany({
      where: { id_curso: entrega.evidencia.id_curso },
      include: { instructor: true }
    });

    for (const ci of cursoInstructores) {
      await NotificationService.notificarUsuario(
        ci.instructor.id_usuario,
        'Nueva Entrega de Evidencia Radicada',
        `${entrega.inscripcion.aprendiz.usuario.nombre} ${entrega.inscripcion.aprendiz.usuario.apellido} ha entregado la versión ${nuevaVersion} de "${entrega.evidencia.nombre}".`,
        'EVIDENCIA',
        '/dashboard?tab=evidencias'
      );
    }

    res.status(201).json({
      message: `Evidencia entregada exitosamente (Versión ${nuevaVersion})`,
      entrega
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al entregar la evidencia', error: error.message });
  }
};

// 4. Calificar entrega por el instructor
exports.calificarEntrega = async (req, res) => {
  try {
    const { id_entrega } = req.params;
    const { calificacion, retroalimentacion, estado } = req.body;
    const evaluadorNombre = req.user ? `${req.user.nombre}` : 'Instructor Titular';

    if (calificacion === undefined || !estado) {
      return res.status(400).json({ message: 'La calificación y el estado son requeridos' });
    }

    // HU-17: Validación de escala institucional estricta (0.0 a 5.0)
    const notaNum = Number(calificacion);
    if (isNaN(notaNum) || notaNum < 0 || notaNum > 5.0) {
      return res.status(400).json({ message: 'La calificación debe ubicarse estrictamente en la escala de 0.0 a 5.0.' });
    }

    const entregaActualizada = await prisma.entregaEvidencia.update({
      where: { id_entrega: Number(id_entrega) },
      data: {
        calificacion: Number(calificacion),
        retroalimentacion,
        estado,
        fecha_evaluacion: new Date(),
        evaluador_nombre: evaluadorNombre
      },
      include: {
        evidencia: true,
        inscripcion: {
          include: { aprendiz: { include: { usuario: true } } }
        }
      }
    });

    // Registrar o actualizar calificación en la tabla histórica CALIFICACION
    await prisma.calificacion.upsert({
      where: {
        uk_inscripcion_evidencia: {
          id_inscripcion: entregaActualizada.id_inscripcion,
          id_evidencia: entregaActualizada.id_evidencia
        }
      },
      update: {
        nota: Number(calificacion),
        observacion: retroalimentacion
      },
      create: {
        id_inscripcion: entregaActualizada.id_inscripcion,
        id_evidencia: entregaActualizada.id_evidencia,
        nota: Number(calificacion),
        observacion: retroalimentacion
      }
    });

    // Notificar al aprendiz con nota y comentario
    const idUsuarioAprendiz = entregaActualizada.inscripcion.aprendiz.id_usuario;
    const obsTexto = retroalimentacion ? ` Comentario: "${retroalimentacion}"` : '';
    await NotificationService.notificarUsuario(
      idUsuarioAprendiz,
      `Evidencia Evaluada: ${estado} (${calificacion}/5.0)`,
      `Tu entrega "${entregaActualizada.evidencia.nombre}" fue calificada con ${calificacion} / 5.0.${obsTexto}`,
      'CALIFICACION',
      '/dashboard?tab=evidencias'
    );

    res.json({
      message: 'Entrega calificada y sincronizada con el libro de calificaciones',
      entrega: entregaActualizada
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al calificar la entrega', error: error.message });
  }
};

// 5. Editar actividad/evidencia (Instructor/Admin)
exports.actualizarEvidencia = async (req, res) => {
  try {
    const { id_evidencia } = req.params;
    const { nombre, descripcion, instrucciones, porcentaje, fecha_limite, estado, id_rap } = req.body;
    const actualizada = await prisma.evidencia.update({
      where: { id_evidencia: Number(id_evidencia) },
      data: {
        ...(nombre && { nombre }),
        ...(descripcion !== undefined && { descripcion }),
        ...(instrucciones !== undefined && { instrucciones }),
        ...(porcentaje !== undefined && { porcentaje: Number(porcentaje) }),
        ...(fecha_limite !== undefined && { fecha_limite: fecha_limite ? new Date(fecha_limite) : null }),
        ...(estado && { estado }),
        ...(id_rap !== undefined && { id_rap: id_rap ? Number(id_rap) : null })
      }
    });
    res.json({ message: 'Evidencia actualizada exitosamente', evidencia: actualizada });
  } catch (error) {
    res.status(500).json({ message: 'Error al actualizar la evidencia', error: error.message });
  }
};

// 6. Eliminación lógica de evidencia (SoftDelete)
exports.eliminarEvidencia = async (req, res) => {
  try {
    const { id_evidencia } = req.params;
    await prisma.evidencia.update({
      where: { id_evidencia: Number(id_evidencia) },
      data: { eliminado_en: new Date() }
    });
    res.json({ message: 'Evidencia eliminada lógicamente' });
  } catch (error) {
    res.status(500).json({ message: 'Error al eliminar la evidencia', error: error.message });
  }
};

// 7. Modificar o reemplazar entrega existente del aprendiz (si actividad abierta o en corrección/recuperación)
exports.editarEntrega = async (req, res) => {
  try {
    const { id_entrega } = req.params;
    const { archivo_nombre, archivo_url, archivo_base64, comentario_aprendiz } = req.body;

    const entregaExistente = await prisma.entregaEvidencia.findUnique({
      where: { id_entrega: Number(id_entrega) },
      include: { evidencia: true }
    });
    if (!entregaExistente) {
      return res.status(404).json({ message: 'Entrega no encontrada' });
    }
    if (entregaExistente.estado === 'APROBADA') {
      return res.status(400).json({ message: 'No se puede modificar una entrega que ya fue APROBADA.' });
    }

    const estaAbierta = !entregaExistente.evidencia.fecha_limite || new Date() <= new Date(entregaExistente.evidencia.fecha_limite);
    const permiteReenvio = entregaExistente.estado === 'REQUIERE_CORRECCION' || entregaExistente.estado === 'NO_APROBADA';
    if (!estaAbierta && !permiteReenvio) {
      return res.status(400).json({ message: 'La fecha límite venció y la actividad no tiene reenvío/recuperación habilitada.' });
    }

    const archivoStr = archivo_nombre || archivo_url || '';
    const extension = archivoStr.includes('.') ? archivoStr.split('.').pop().toLowerCase() : '';
    const extensionesProhibidas = ['exe', 'bat', 'cmd', 'sh', 'php', 'vbs', 'msi', 'ps1', 'scr'];
    if (extension && extensionesProhibidas.includes(extension)) {
      return res.status(400).json({ message: `Archivo rechazado: extensión .${extension} no permitida.` });
    }

    const savedFileUrl = saveUploadedBase64File(archivo_nombre, archivo_base64, `ev_${entregaExistente.id_evidencia}_edit`);

    const actualizada = await prisma.entregaEvidencia.update({
      where: { id_entrega: Number(id_entrega) },
      data: {
        ...(archivo_nombre && { archivo_nombre }),
        ...(savedFileUrl ? { archivo_url: savedFileUrl } : (archivo_url !== undefined ? { archivo_url } : {})),
        ...(archivo_base64 && { archivo_base64 }),
        ...(comentario_aprendiz !== undefined && { comentario_aprendiz }),
        estado: 'ENTREGADA',
        fecha_entrega: new Date()
      }
    });

    res.json({ message: 'Entrega modificada exitosamente', entrega: actualizada });
  } catch (error) {
    res.status(500).json({ message: 'Error al modificar la entrega', error: error.message });
  }
};

// 8. Vista previa segura de archivos subidos (.docx, .txt, .csv, .md, .json) con respaldo en MySQL
exports.previewArchivo = async (req, res) => {
  try {
    const { url, id_entrega } = req.query;
    if (!url || !url.startsWith('/uploads/evidencias/')) {
      return res.status(400).json({ message: 'Ruta de archivo inválida para vista previa local.' });
    }

    const fileName = path.basename(url);
    const fullPath = path.join(__dirname, '../../uploads/evidencias', fileName);
    let buffer = null;

    if (fs.existsSync(fullPath)) {
      buffer = fs.readFileSync(fullPath);
    } else {
      const entrega = await prisma.entregaEvidencia.findFirst({
        where: id_entrega ? { id_entrega: Number(id_entrega) } : { archivo_url: url },
        select: { archivo_base64: true }
      });
      if (entrega?.archivo_base64) {
        const b64 = entrega.archivo_base64.includes(',') ? entrega.archivo_base64.split(',')[1] : entrega.archivo_base64;
        buffer = Buffer.from(b64, 'base64');
      }
    }

    if (!buffer) {
      return res.json({
        tipo: 'missing',
        nombre: fileName,
        mensaje: 'Este archivo fue subido antes de la actualización de almacenamiento persistente y ya no se encuentra en el disco. Vuelve a subir la entrega para visualizarlo en línea.'
      });
    }

    const ext = path.extname(fileName).toLowerCase();
    if (ext === '.docx') {
      const mammoth = require('mammoth');
      const result = await mammoth.convertToHtml({ buffer });
      return res.json({ tipo: 'html', html: result.value, nombre: fileName });
    }

    if (['.txt', '.md', '.csv', '.json', '.log'].includes(ext)) {
      return res.json({ tipo: 'text', text: buffer.toString('utf8'), nombre: fileName });
    }

    return res.json({ tipo: 'direct', url, nombre: fileName });
  } catch (error) {
    res.status(500).json({ message: 'No se pudo generar la vista previa del archivo', error: error.message });
  }
};

// 9. Descarga resiliente (disco o respaldo base64 en MySQL)
exports.descargarArchivo = async (req, res) => {
  try {
    const { id_entrega } = req.params;
    const entrega = await prisma.entregaEvidencia.findUnique({
      where: { id_entrega: Number(id_entrega) },
      select: { archivo_nombre: true, archivo_url: true, archivo_base64: true }
    });

    if (!entrega) return res.status(404).json({ message: 'Entrega no encontrada' });

    if (entrega.archivo_url && entrega.archivo_url.startsWith('http')) {
      return res.redirect(entrega.archivo_url);
    }

    let buffer = null;
    if (entrega.archivo_url && entrega.archivo_url.startsWith('/uploads/evidencias/')) {
      const fullPath = path.join(__dirname, '../../uploads/evidencias', path.basename(entrega.archivo_url));
      if (fs.existsSync(fullPath)) buffer = fs.readFileSync(fullPath);
    }

    if (!buffer && entrega.archivo_base64) {
      const b64 = entrega.archivo_base64.includes(',') ? entrega.archivo_base64.split(',')[1] : entrega.archivo_base64;
      buffer = Buffer.from(b64, 'base64');
    }

    if (!buffer) {
      return res.status(404).json({ message: 'El archivo físico ya no está disponible en el servidor.' });
    }

    const nombre = entrega.archivo_nombre || 'evidencia_edunova';
    res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(nombre)}"`);
    res.send(buffer);
  } catch (error) {
    res.status(500).json({ message: 'Error al descargar el archivo', error: error.message });
  }
};

