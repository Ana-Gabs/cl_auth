const express = require('express');
const bcrypt  = require('bcryptjs');              
const router  = express.Router();
const { getDb }    = require('../config/db');
const generarToken = require('../utils/generarToken');

router.post('/login', async (req, res) => {
  const { correo, contrasena } = req.body;
  if (!correo || !contrasena) {
    return res.status(400).json({ message: 'Correo y contraseña son requeridos' });
  }

  const db = getDb();
  try {
    // 1. Cliente
    const cliente = await db.collection('clientes').findOne({ emailrespEmpresa: correo });
    if (cliente && await bcrypt.compare(contrasena, cliente.contrasenaAcceso)) {
      const token = generarToken({ id: cliente._id, correo, rol: 'cliente' });
      return res.json({ message: 'Login exitoso', token, rol: 'cliente' });
    }

    // 2. Usuario interno (usuarios)
    const usuario = await db.collection('usuarios').findOne({ email: correo });
    if (usuario && await bcrypt.compare(contrasena, usuario.password)) {
      const token = generarToken({ id: usuario._id, correo, rol:  'administrador' });
      return res.json({ message: 'Login exitoso', token, rol: 'administrador' });
    }

    // 3. Empleado_cliente
    const empCliente = await db.collection('empleados_clientes').findOne({ email: correo });
    if (empCliente && await bcrypt.compare(contrasena, empCliente.contrasena)) {
      const token = generarToken({ id: empCliente._id, correo, rol: 'empleado_cliente' });
      return res.json({ message: 'Login exitoso', token, rol: 'empleado_cliente' });
    }

    // Ningún tipo de usuario coincide
    res.status(401).json({ message: 'Credenciales inválidas' });

  } catch (error) {
    console.error('Error en /auth/login:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
});

module.exports = router;
