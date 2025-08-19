const Usuarios = require('../models/usuarios')
const jwt = require('jsonwebtoken')
const bcrypt = require('bcrypt')
const enviarEmail = require('../utils/emailService');


exports.registrarUsuario = async (req, res) => {
    const { email, password, nombre, nivel } = req.body;

    try {
        const usuarioExistente = await Usuarios.findOne({ where: { email } });
        if (usuarioExistente) {
            return res.status(400).json({ mensaje: 'El email ya está registrado' });
        }

        const usuario = await Usuarios.create({
            email,
            nombre,
            nivel,
            password: await bcrypt.hash(password, 12),
            activo: false
        });

        // Crear token de verificación
        const token = jwt.sign({ email }, 'SECRETO_VERIFICACION', { expiresIn: '1d' });
        const link = `https://vpn-lifetime-forestry-zope.trycloudflare.com/verificar-email?token=${token}`;

        // Enviar email
        await enviarEmail(
            email,
            'Verificá tu cuenta',
            `Hacé clic en este link para verificar: <a href="${link}" style="display: inline-block; padding: 10px 20px; background-color: #ff5757; color: #ffffff; text-decoration: none; border-radius: 5px; font-weight: bold;">Verificar email</a>`
        );

        res.json({ mensaje: 'Usuario creado. Revisá tu email para activarlo.' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al registrar usuario' });
    }
};

exports.verificarEmail = async (req, res) => {
    try {
        const { token } = req.query;
        const decoded = jwt.verify(token, 'SECRETO_VERIFICACION');

        const usuario = await Usuarios.findOne({ where: { email: decoded.email } });
        if (!usuario) return res.status(404).json({ mensaje: 'Usuario no encontrado' });

        usuario.activo = true;
        await usuario.save();

        res.json({ mensaje: 'Email verificado correctamente. Ya podés iniciar sesión.' });

    } catch (error) {
        res.status(400).json({ mensaje: 'Token inválido o expirado' });
    }
};


exports.iniciarSesion = async (req, res, next) => {
    let condition = { where: { email: req.body.email } };
    const usuario = await Usuarios.findOne(condition);

    if (!usuario) {
        await res.status(401).json({ mensaje: 'Usuario no existe' });
        return next();
    }

    // Verificación de cuenta activa
    if (!usuario.activo) {
        await res.status(401).json({ mensaje: 'Verificá tu email antes de iniciar sesión.' });
        return next();  // No continuar si el email no está verificado
    }

    // Verificación de contraseña
    if (!bcrypt.compareSync(req.body.password, usuario.password)) {
        await res.status(401).json({ mensaje: 'Password incorrecto' });
        return next();
    }

    // Crear token si todo es correcto
    const token = jwt.sign({
        email: usuario.email,
        nivel: usuario.nivel,
        nombre: usuario.nombre
    }, 'LLAVESECRETA', {
        expiresIn: '5h'
    });

    const datos = {
        nombre: usuario.nombre,
        nivel: usuario.nivel
    };

    res.json({ token, datos });
};
//mostrar todos
exports.mostrarUsuarios = async (req, res, next) => {
    const usuarios = await Usuarios.findAll({})
    if (!usuarios) {
        console.log(error);
        next()
    }
    res.json(usuarios)
}
exports.editarUsuarios = async (req, res, next) => {
    let condition = { where: { id: req.params.idUsuario } }
    const usuario = await Usuarios.update({
        email: req.body.email,
        password: req.body.password,
        nivel: req.body.nivel,
        nombre: req.body.nombre

    }, condition)
    if (!usuario) {
        console.log(error);
        next()
    }
    res.json({
        mensaje: 'Editado correctamente'
    })
}

exports.mostrarUsuario = async (req, res, next) => {
    let condition = { where: { id: req.params.idUsuario } }
    const usuario = await Usuarios.findOne(condition)
    if (!usuario) {
        res.json({ mensaje: 'No hay turno con ese ID' })
        next()
    }
    res.json(usuario)
}

exports.eliminarUsuarios = async (req, res, next) => {
    let condition = { where: { id: req.params.idUsuario } }
    const usuario = await Usuarios.destroy(condition)
    if (!condition) {
        console.log(error);
        next()
    }
    res.json({ mensaje: 'Usuario eliminado' })
}
