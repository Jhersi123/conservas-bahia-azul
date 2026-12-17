
"use strict";

// Conservas Bahía Azul
// Lógica independiente de la interfaz.
// Autor: Bernal Jhersi

function redondear(valor) {
    return Math.round((valor + Number.EPSILON) * 100) / 100;
}

function validarCantidad(valor) {
    const texto = String(valor).trim();

    return /^(0|[1-9]\d*)$/.test(texto)
        && Number.isSafeInteger(Number(texto))
        && Number(texto) <= 10000;
}

function obtenerDescuento(totalCajas, configuracion) {

    const tramos = [...configuracion.descuentos]
        .sort((a, b) => b.minimo - a.minimo);

    const tramo = tramos.find(
        item => totalCajas >= item.minimo
    );

    return tramo ? tramo.porcentaje : 0;
}

function calcularPedido(productos, configuracion) {

    let subtotal = 0;
    let totalCajas = 0;
    let totalUnidades = 0;

    const detalle = [];

    for (const producto of productos) {

        if (!validarCantidad(producto.cantidad)) {
            throw new Error(
                "Ingresa cantidades enteras válidas."
            );
        }

        const cantidad = Number(producto.cantidad);

        if (cantidad === 0) continue;

        if (
            !Number.isFinite(producto.precio) ||
            producto.precio < 0
        ) {
            throw new Error("Precio inválido.");
        }

        const importe = redondear(
            producto.precio * cantidad
        );

        subtotal += importe;
        totalCajas += cantidad;
        totalUnidades += producto.unidades * cantidad;

        detalle.push({
            nombre: producto.nombre,
            cantidad: cantidad,
            precio: producto.precio,
            importe: importe
        });
    }

    subtotal = redondear(subtotal);

    const porcentaje = obtenerDescuento(
        totalCajas,
        configuracion
    );

    const descuento = redondear(subtotal * porcentaje);

    const baseImponible = redondear(
        subtotal - descuento
    );

    const igv = redondear(
        baseImponible * configuracion.igv
    );

    const total = redondear(baseImponible + igv);

    return {
        detalle,
        totalCajas,
        totalUnidades,
        subtotal,
        porcentaje,
        descuento,
        baseImponible,
        igv,
        total
    };
}

function formatearSoles(valor) {

    return new Intl.NumberFormat("es-PE", {
        style: "currency",
        currency: "PEN",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(valor);
}

// Permite ejecutar pruebas desde Node.js.

if (typeof module !== "undefined") {

    module.exports = {
        redondear,
        validarCantidad,
        obtenerDescuento,
        calcularPedido,
        formatearSoles
    };
}
