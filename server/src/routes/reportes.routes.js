const express = require('express');
const router = express.Router();
const controller = require('../controllers/reportes.controller');
const { verifyToken, requireRole } = require('../middlewares/auth.middleware');

router.get('/instructor-reportes', verifyToken, controller.getReportesInstructor);
router.get('/instructor-reportes/exportar/excel', verifyToken, controller.exportarReportesInstructorExcel);
router.post('/instructor-reportes', verifyToken, requireRole('INSTRUCTOR', 'ADMIN'), controller.crearReporteInstructor);
router.put('/instructor-reportes/:id', verifyToken, requireRole('INSTRUCTOR', 'ADMIN'), controller.actualizarReporteInstructor);
router.patch('/instructor-reportes/:id/leido', verifyToken, controller.marcarReporteLeido);
router.delete('/instructor-reportes/:id', verifyToken, requireRole('INSTRUCTOR', 'ADMIN'), controller.eliminarReporteInstructor);

router.get('/aprendiz/:id_inscripcion', controller.getReporteAprendiz);
router.get('/ficha/:id_curso', controller.getReporteFicha);
router.get('/exportar/excel', controller.exportarExcel);

module.exports = router;

