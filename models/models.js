const Sequelize = require('sequelize');
const db = require('../config/config'); // Ajustá la ruta según tu proyecto

// Tabla Proveedores
const Proveedores = db.define('proveedores', {
    id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    nombre: {
        type: Sequelize.STRING,
        allowNull: false,
    },
    telefono: {
        type: Sequelize.STRING,
        allowNull: true,
    }
});

// Tabla Insumos
const Insumos = db.define('insumos', {
    id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    nombre: {
        type: Sequelize.STRING,
    },
    unidad_medida: {
        type: Sequelize.STRING,
    },
});

// Tabla Productos Finales
const ProductosFinales = db.define('productos_finales', {
    id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    nombre: {
        type: Sequelize.STRING,
    },
    unidad_medida: {
        type: Sequelize.STRING,
    },
});

// Tabla Lotes de Insumos
const LotesInsumos = db.define('lotes_insumos', {
    id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    lote: {
        type: Sequelize.STRING,
        allowNull: false,
    },
    fecha_elaboracion: {
        type: Sequelize.DATE,
        allowNull: true,
    },
    fecha_vencimiento: {        // NUEVO CAMPO
        type: Sequelize.DATE,
        allowNull: false,
    },
    cantidadInicial: {              // cantidad ingresada al crear el lote
        type: Sequelize.FLOAT,
        allowNull: false,
    },
    stockDisponible: {              // stock que va bajando al producir
        type: Sequelize.FLOAT,
        allowNull: false,
    },
    insumoId: {
        type: Sequelize.INTEGER,
        allowNull: false,
    },
    proveedorId: {
        type: Sequelize.INTEGER,
        allowNull: false,
    },

});
const Produccion = db.define('produccion', {
    id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
    productoFinalId: { type: Sequelize.INTEGER, allowNull: false },
    cantidadProducida: { type: Sequelize.FLOAT, allowNull: false }, // Ej: 50 milanesas
    fechaProduccion: { type: Sequelize.DATE, allowNull: false },
    fecha_vencimiento: { type: Sequelize.DATE, allowNull: false },
    fecha_congelado: { type: Sequelize.DATE, allowNull: true }

});
const ProduccionDetalle = db.define('produccion_detalle', {
    id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
    produccionId: { type: Sequelize.INTEGER, allowNull: false }, // FK a Producción
    loteInsumoId: { type: Sequelize.INTEGER, allowNull: false },
    cantidadUsada: { type: Sequelize.FLOAT, allowNull: false }
});

// Insumos y lotes
Insumos.hasMany(LotesInsumos, { foreignKey: 'insumoId', as: 'lotes' });
LotesInsumos.belongsTo(Insumos, { foreignKey: 'insumoId', as: 'insumo' });

// Proveedores y lotes
LotesInsumos.belongsTo(Proveedores, { foreignKey: 'proveedorId', as: 'proveedor' });
Proveedores.hasMany(LotesInsumos, { foreignKey: 'proveedorId', as: 'lotes' });

// Producción y detalles
Produccion.hasMany(ProduccionDetalle, { foreignKey: 'produccionId', as: 'detalles', onDelete: 'CASCADE', hooks: true });
ProduccionDetalle.belongsTo(Produccion, { foreignKey: 'produccionId', as: 'produccion' });

// Detalles y lotes
ProduccionDetalle.belongsTo(LotesInsumos, { foreignKey: 'loteInsumoId', as: 'loteInsumo' });

// Producción y producto final
Produccion.belongsTo(ProductosFinales, { foreignKey: 'productoFinalId', as: 'productoFinal' });


module.exports = {
    Proveedores,
    Insumos,
    ProductosFinales,
    LotesInsumos,
    Produccion, ProduccionDetalle
};
