
const test = require("node:test");
const assert = require("node:assert/strict");

const {
    validarCantidad,
    obtenerDescuento,
    calcularPedido,
    redondear
} = require("../js/cotizador.js");

const configuracion = require("../data/descuentos.json");

const productos = require("../data/productos.json");

function pedido(cantidad, id = 10) {

    const producto = productos.find(p => p.id === id);

    return calcularPedido(
        [{ ...producto, cantidad }],
        configuracion
    );
}

test("El catálogo contiene doce productos", () => {

    assert.equal(productos.length, 12);
});

test("Existen cuatro categorías", () => {

    const categorias = new Set(
        productos.map(p => p.categoria)
    );

    assert.equal(categorias.size, 4);
});

test("Pedido vacío: total igual a cero", () => {

    assert.equal(pedido(0).total, 0);
});

test("Una caja de S/ 215", () => {

    assert.equal(pedido(1).total, 253.70);
});

test("Nueve cajas no reciben descuento", () => {

    assert.equal(pedido(9).porcentaje, 0);
    assert.equal(pedido(9).total, 2283.30);
});

test("Diez cajas reciben 5 por ciento", () => {

    const resultado = pedido(10);

    assert.equal(resultado.porcentaje, 0.05);
    assert.equal(resultado.descuento, 107.50);
    assert.equal(resultado.total, 2410.15);
});

test("Veinticuatro cajas reciben 5 por ciento", () => {

    assert.equal(
        obtenerDescuento(24, configuracion),
        0.05
    );
});

test("Veinticinco cajas reciben 8 por ciento", () => {

    const resultado = pedido(25);

    assert.equal(resultado.porcentaje, 0.08);
    assert.equal(resultado.total, 5835.10);
});

test("Cantidad negativa no permitida", () => {

    assert.equal(validarCantidad("-5"), false);

    assert.throws(() => pedido(-5));
});

test("Cantidad decimal no permitida", () => {

    assert.equal(validarCantidad("2.5"), false);

    assert.throws(() => pedido(2.5));
});

test("Texto y campo vacío no permitidos", () => {

    assert.equal(validarCantidad("hola"), false);
    assert.equal(validarCantidad(""), false);
});

test("Notación exponencial no permitida", () => {

    assert.equal(validarCantidad("1e2"), false);
});

test("Redondeo a dos decimales", () => {

    assert.equal(redondear(1.005), 1.01);
});

test("Suma de diferentes tipos de cajas", () => {

    const resultado = calcularPedido(
        [
            { ...productos[9], cantidad: 5 },
            { ...productos[10], cantidad: 5 }
        ],
        configuracion
    );

    assert.equal(resultado.totalCajas, 10);
    assert.equal(resultado.totalUnidades, 480);
    assert.equal(resultado.subtotal, 2100);
    assert.equal(resultado.descuento, 105);
    assert.equal(resultado.igv, 359.10);
    assert.equal(resultado.total, 2354.10);
});

test("Caja familiar contiene 24 latas", () => {

    assert.equal(pedido(2, 12).totalUnidades, 48);
});
