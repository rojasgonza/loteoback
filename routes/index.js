const express = require('express')
const router = express.Router()
const db = require('../config/config')
const { Op } = require('sequelize')
const auth = require('../middleware/auth')
const usuariosController = require('../controllers/usuariosController')
const {
    Proveedores,
    Insumos,
    ProductosFinales,
    LotesInsumos,
    Produccion, ProduccionDetalle
} = require('../models/models');
// o la ruta que uses para importar tus modelos


module.exports = function () {
    router.post('/proveedores', async (req, res) => {
        try {
            const proveedor = await Proveedores.create(req.body);
            res.json(proveedor);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    // Leer todos proveedores
    router.get('/proveedores', async (req, res) => {
        try {
            const proveedores = await Proveedores.findAll();
            res.json(proveedores);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    // Actualizar proveedor
    router.put('/proveedores/:id', async (req, res) => {
        try {
            const { id } = req.params;
            await Proveedores.update(req.body, { where: { id } });
            const proveedor = await Proveedores.findByPk(id);
            res.json(proveedor);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    // Borrar proveedor
    router.delete('/proveedores/:id', async (req, res) => {
        try {
            const { id } = req.params;
            await Proveedores.destroy({ where: { id } });
            res.json({ message: 'Proveedor eliminado' });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    // --- CRUD Insumos ---

    router.post('/insumos', async (req, res) => {
        try {
            const insumo = await Insumos.create(req.body);
            res.json(insumo);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    router.get('/insumos', async (req, res) => {
        try {
            const insumos = await Insumos.findAll();
            res.json(insumos);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    router.put('/insumos/:id', async (req, res) => {
        try {
            const { id } = req.params;
            await Insumos.update(req.body, { where: { id } });
            const insumo = await Insumos.findByPk(id);
            res.json(insumo);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    router.delete('/insumos/:id', async (req, res) => {
        try {
            const { id } = req.params;
            await Insumos.destroy({ where: { id } });
            res.json({ message: 'Insumo eliminado' });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    // --- CRUD Productos Finales ---

    router.post('/productos_finales', async (req, res) => {
        try {
            const producto = await ProductosFinales.create(req.body);
            res.json(producto);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    router.get('/productos_finales', async (req, res) => {
        try {
            const productos = await ProductosFinales.findAll();
            res.json(productos);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    router.put('/productos_finales/:id', async (req, res) => {
        try {
            const { id } = req.params;
            await ProductosFinales.update(req.body, { where: { id } });
            const producto = await ProductosFinales.findByPk(id);
            res.json(producto);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    router.delete('/productos_finales/:id', async (req, res) => {
        try {
            const { id } = req.params;
            await ProductosFinales.destroy({ where: { id } });
            res.json({ message: 'Producto final eliminado' });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    // --- CRUD Lotes Insumos ---

    // Bulk create lotes_insumos
    // Modelos Sequelize (ejemplo en models/index.js o donde definas modelos)
    LotesInsumos.belongsTo(Insumos, { foreignKey: 'insumoId', as: 'Insumo' });
    LotesInsumos.belongsTo(Proveedores, { foreignKey: 'proveedorId', as: 'Proveedor' });

    // Rutas (routes.js o similar)

    function generarLoteAleatorio() {
        return Math.floor(1000 + Math.random() * 900000); // Números entre 1000 y 9999
    }

    async function generarLoteUnico() {
        let lote;
        let existe = true;

        while (existe) {
            lote = generarLoteAleatorio();
            const encontrado = await LotesInsumos.findOne({ where: { lote } });
            existe = !!encontrado;
        }

        return lote.toString();
    }


    router.post('/lotes_insumos', async (req, res) => {
        try {
            const loteGenerado = await generarLoteUnico();

            const nuevoLote = await LotesInsumos.create({
                ...req.body,
                lote: loteGenerado,
                stockDisponible: req.body.cantidadInicial, // stock arranca igual a lo ingresado
            });

            res.json(nuevoLote);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });


    router.get('/lotes_insumos', async (req, res) => {
        try {
            const lotes = await LotesInsumos.findAll({
                include: [
                    { model: Insumos, as: 'Insumo', attributes: ['id', 'nombre', 'unidad_medida'] },
                    { model: Proveedores, as: 'Proveedor', attributes: ['id', 'nombre'] },
                ],
                order: [['id', 'DESC']],
            });
            res.json(lotes);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    router.put('/lotes_insumos/:id', async (req, res) => {
        try {
            const { id } = req.params;
            await LotesInsumos.update(req.body, { where: { id } });
            const lote = await LotesInsumos.findByPk(id, {
                include: [
                    { model: Insumos, as: 'Insumo', attributes: ['id', 'nombre', 'unidad_medida'] },
                    { model: Proveedores, as: 'Proveedor', attributes: ['id', 'nombre'] },
                ],
            });
            res.json(lote);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    router.delete('/lotes_insumos/:id', async (req, res) => {
        try {
            const { id } = req.params;
            await LotesInsumos.destroy({ where: { id } });
            res.json({ message: 'Lote de insumo eliminado' });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    // --- CRUD Producción ---

    // Bulk create producción
    router.post('/produccion', async (req, res) => {
        try {
            // req.body debe ser un array de producciones, ej:
            // [{productoFinalId:1, loteInsumoId:2, cantidadUsada:3.5, fechaProduccion:'2025-08-06'}, {...}]
            const producciones = await Produccion.bulkCreate(req.body);

            res.json(producciones);

        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });
    router.get('/produccion', async (req, res) => {
        try {
            const producciones = await Produccion.findAll({
                include: [
                    { model: ProductosFinales, as: 'productoFinal' },
                    {
                        model: ProduccionDetalle,
                        as: 'detalles',
                        include: [
                            {
                                model: LotesInsumos,
                                as: 'loteInsumo',
                                include: [
                                    { model: Insumos, as: 'insumo', attributes: ['id', 'nombre', 'unidad_medida'] },
                                    { model: Proveedores, as: 'proveedor', attributes: ['id', 'nombre'] },
                                ],
                            },
                        ],
                    },
                ],
                order: [['id', 'DESC']],
            });

            res.json(producciones);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    router.put('/produccion/:id', async (req, res) => {
        try {
            const { id } = req.params;
            await Produccion.update(req.body, { where: { id } });
            const produccion = await Produccion.findByPk(id);
            res.json(produccion);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    router.delete('/produccion/:id', async (req, res) => {
        try {
            const { id } = req.params;
            await Produccion.destroy({ where: { id } });
            res.json({ message: 'Registro de producción eliminado' });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });
    // GET producción con detalles y relaciones completas (producto final + detalles + lotes e insumos)
    router.get('/produccion/:id', async (req, res) => {
        const { id } = req.params;

        try {
            const produccion = await Produccion.findByPk(id, {
                include: [
                    { model: ProductosFinales, as: 'productoFinal' },
                    {
                        model: ProduccionDetalle,
                        as: 'detalles',
                        include: [
                            {
                                model: LotesInsumos,
                                as: 'loteInsumo',
                                include: [
                                    { model: Insumos, as: 'insumo' },
                                    { model: Proveedores, as: 'proveedor' }
                                ]
                            }
                        ]
                    }
                ]
            });

            if (!produccion) return res.status(404).json({ error: 'Producción no encontrada' });

            res.json(produccion);

        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    router.post('/produccion/compuesta', async (req, res) => {
        const { productoFinalId, fechaProduccion, fechaVencimiento, cantidadProducida, insumosUsados, fechaCongelado } = req.body;

        if (!productoFinalId || !fechaProduccion || !fechaVencimiento || !cantidadProducida || !insumosUsados?.length) {
            return res.status(400).json({ error: 'Datos incompletos' });
        }

        const t = await db.transaction();

        try {
            // Crear cabecera
            const produccionCreada = await Produccion.create({
                productoFinalId,
                fechaProduccion,
                fecha_vencimiento: fechaVencimiento,
                fecha_congelado: fechaCongelado,
                cantidadProducida,
            }, { transaction: t });

            // Crear detalles + descontar stock
            for (const i of insumosUsados) {
                await ProduccionDetalle.create({
                    produccionId: produccionCreada.id,
                    loteInsumoId: i.loteInsumoId,
                    cantidadUsada: i.cantidadUsada,
                }, { transaction: t });

                // Descontar del stock del lote
                const lote = await LotesInsumos.findByPk(i.loteInsumoId, { transaction: t });
                if (!lote) throw new Error(`Lote ${i.loteInsumoId} no encontrado`);

                if (lote.stockDisponible < i.cantidadUsada) {
                    throw new Error(`Stock insuficiente en lote ${lote.lote}`);
                }

                lote.stockDisponible -= i.cantidadUsada;
                await lote.save({ transaction: t });
            }

            await t.commit();

            res.status(201).json({ produccion: produccionCreada });
        } catch (error) {
            await t.rollback();
            res.status(500).json({ error: error.message });
        }
    });
    router.get('/stock/detallado', async (req, res) => {
        try {
            const lotes = await LotesInsumos.findAll({
                attributes: [
                    'id',
                    'lote',
                    'cantidadInicial',
                    'stockDisponible',
                    'fecha_elaboracion',
                    'fecha_vencimiento'
                ],
                include: [
                    { model: Insumos, as: 'Insumo', attributes: ['id', 'nombre', 'unidad_medida'] },
                    { model: Proveedores, as: 'Proveedor', attributes: ['id', 'nombre', 'telefono'] }
                ],
                order: [['fecha_elaboracion', 'DESC']]
            });

            res.json(lotes);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });


    //usuarios
    router.post('/crear-cuenta', usuariosController.registrarUsuario)
    router.post('/iniciar-sesion', usuariosController.iniciarSesion)
    router.get('/usuarios', usuariosController.mostrarUsuarios)
    router.put('/usuarios/:idUsuario', usuariosController.editarUsuarios)
    router.get('/usuarios/:idUsuario', usuariosController.mostrarUsuario)
    router.delete('/usuarios/eliminar/:idUsuario', usuariosController.eliminarUsuarios)
    router.get('/verificar-email', usuariosController.verificarEmail);
    return router
}
