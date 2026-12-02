const express = require('express');
const router = express.Router();
const controller = require('../controllers/alertas.controller');
const { verifyToken, requireRole } = require('../middlewares/auth.middleware');

router.get('/', verifyToken, controller.getAlertas);
router.get('/:id', verifyToken, controller.getAlertaById);
router.post('/', verifyToken, requireRole('ADMIN', 'INSTRUCTOR'), controller.crearAlerta);
router.put('/:id', verifyToken, requireRole('ADMIN', 'INSTRUCTOR'), controller.actualizarAlerta);
router.delete('/:id', verifyToken, requireRole('ADMIN', 'INSTRUCTOR'), controller.eliminarAlerta);
router.patch('/:id/estado', verifyToken, requireRole('ADMIN', 'INSTRUCTOR'), controller.cambiarEstadoAlerta);
router.post('/evaluar-reglas', verifyToken, requireRole('ADMIN', 'INSTRUCTOR'), controller.evaluarReglasAutomaticas);

module.exports = router;

