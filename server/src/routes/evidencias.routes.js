const express = require('express');
const router = express.Router();
const controller = require('../controllers/evidencias.controller');
const { verifyToken, requireRole } = require('../middlewares/auth.middleware');

router.get('/preview', controller.previewArchivo);
router.get('/descargar/:id_entrega', controller.descargarArchivo);
router.get('/curso/:id_curso', controller.getEvidenciasPorCurso);
router.post('/', verifyToken, requireRole('INSTRUCTOR', 'ADMIN'), controller.crearEvidencia);
router.put('/:id_evidencia', verifyToken, requireRole('INSTRUCTOR', 'ADMIN'), controller.actualizarEvidencia);
router.delete('/:id_evidencia', verifyToken, requireRole('INSTRUCTOR', 'ADMIN'), controller.eliminarEvidencia);
router.post('/:id_evidencia/entregar', verifyToken, requireRole('APRENDIZ'), controller.entregarEvidencia);
router.put('/entregas/:id_entrega', verifyToken, requireRole('APRENDIZ'), controller.editarEntrega);
router.post('/entregas/:id_entrega/calificar', verifyToken, requireRole('INSTRUCTOR', 'ADMIN'), controller.calificarEntrega);

module.exports = router;

