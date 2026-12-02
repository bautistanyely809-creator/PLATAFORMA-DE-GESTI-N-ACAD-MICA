const express = require('express');
const router = express.Router();
const controller = require('../controllers/notificaciones.controller');
const { verifyToken } = require('../middlewares/auth.middleware');

router.get('/', verifyToken, controller.getNotificacionesUsuario);
router.put('/:id/leida', verifyToken, controller.marcarComoLeida);
router.put('/marcar-todas/todas', verifyToken, controller.marcarTodasComoLeidas);

module.exports = router;

