const express = require('express');
const router = express.Router();
const controller = require('../controllers/competencias.controller');
const { verifyToken, requireRole } = require('../middlewares/auth.middleware');

router.get('/programa/:id_programa', controller.getCompetenciasPorPrograma);
router.get('/seguimiento/:id_inscripcion', controller.getSeguimientoAprendiz);
router.get('/ficha/:id_curso', controller.getSeguimientoFicha);
router.post('/evaluar', verifyToken, requireRole('INSTRUCTOR', 'ADMIN'), controller.evaluarCompetencia);
router.post('/', verifyToken, requireRole('INSTRUCTOR', 'ADMIN'), controller.crearCompetencia);
router.put('/:id', verifyToken, requireRole('INSTRUCTOR', 'ADMIN'), controller.actualizarCompetencia);
router.delete('/:id', verifyToken, requireRole('INSTRUCTOR', 'ADMIN'), controller.eliminarCompetencia);
router.post('/:id/raps', verifyToken, requireRole('INSTRUCTOR', 'ADMIN'), controller.crearRap);
router.put('/raps/:id_rap', verifyToken, requireRole('INSTRUCTOR', 'ADMIN'), controller.actualizarRap);
router.delete('/raps/:id_rap', verifyToken, requireRole('INSTRUCTOR', 'ADMIN'), controller.eliminarRap);

module.exports = router;

