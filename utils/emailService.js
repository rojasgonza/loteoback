const nodemailer = require('nodemailer');
require('dotenv').config({ path: '.env' })

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

const enviarEmail = async (para, asunto, contenido) => {
    await transporter.sendMail({
        from: 'TuApp <tuemail@gmail.com>',
        to: para,
        subject: asunto,
        html: `<p>${contenido}</p>`
    });
};

module.exports = enviarEmail;

