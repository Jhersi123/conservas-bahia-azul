
"use strict";

document.addEventListener("DOMContentLoaded", async () => {

    let productos = [];
    let configuracion;

    const categorias = {
        aceite: "En aceite",
        salsa: "En salsa",
        familiar: "Familiar",
        mayorista: "Mayorista"
    };

    const contenedor = document.getElementById("productos");
    const buscador = document.getElementById("buscar");
    const filtro = document.getElementById("filtro-categoria");
    const presentacion = document.getElementById("filtro-presentacion");
    const estado = document.getElementById("estado-catalogo");
    const listaMayorista = document.getElementById("lista-mayorista");

    const imprimir = document.getElementById("imprimir-pedido");
    const estadoTotal = document.getElementById("estado-total");
    const errorPedido = document.getElementById("error-pedido");

    let ultimoTotal = null;

    function crear(etiqueta, clase, texto) {

        const elemento = document.createElement(etiqueta);

        if (clase) elemento.className = clase;

        if (texto !== undefined) {
            elemento.textContent = texto;
        }

        return elemento;
    }

    // Genera una tarjeta a partir de JSON.

    function crearTarjeta(producto) {

        const tarjeta = crear(
            "article",
            "producto-card rounded-xl shadow-sm"
        );

        const visual = crear(
            "div",
            "producto-visual " + producto.categoria
        );

        const marca = crear(
            "span",
            "",
            "BAHÍA AZUL"
        );

        const informacion = crear(
            "strong",
            "",
            producto.peso
        );

        // BA-IMAGENES-SESION05
        // Los datos JSON determinan el archivo, no el texto de la etiqueta de la imagen.
        const foto = document.createElement("picture");
        foto.className = "foto";
        const fuente = document.createElement("source");
        fuente.type = "image/webp";
        const ruta = producto.imagen.replace(/\.webp$/i, "");
        fuente.srcset = ruta + "-400.webp 400w, " + ruta + ".webp 500w";
        fuente.sizes = "(min-width:1024px) 31vw, (min-width:768px) 46vw, 92vw";
        const img = document.createElement("img");
        img.src = ruta + ".jpg";
        img.srcset = ruta + "-400.jpg 400w, " + ruta + ".jpg 500w";
        img.sizes = fuente.sizes;
        img.width = 500;
        img.height = 500;
        img.loading = "lazy";
        img.decoding = "async";
        img.alt = "Ilustración de referencia: " + producto.nombre + ", " + producto.peso;
        img.addEventListener("error", () => visual.replaceChildren(marca, informacion), { once: true });
        foto.append(fuente, img);
        visual.append(foto);

        // Insertaremos las imágenes cuando estén disponibles.
        // Por ahora se muestra una presentación visual provisional.

        const cuerpo = crear("div", "producto-body");

        const categoria = crear(
            "span",
            "producto-categoria",
            categorias[producto.categoria]
        );

        const titulo = crear(
            "h3",
            "",
            producto.nombre
        );

        const descripcion = crear(
            "p",
            "producto-descripcion",
            producto.descripcion
        );

        const precio = crear(
            "strong",
            "producto-precio",
            formatearSoles(producto.precio)
        );

        const unidad = crear(
            "small",
            "",
            producto.peso
        );

        cuerpo.append(
            categoria,
            titulo,
            descripcion,
            precio,
            unidad
        );

        if (producto.categoria === "mayorista") {

            const boton = crear(
                "button",
                "btn btn-primary",
                "Agregar una caja"
            );

            boton.type = "button";

            boton.addEventListener("click", () => {

                const campo = document.getElementById(
                    "cantidad-" + producto.id
                );

                if (campo) {

                    const cantidad = Number(campo.value) || 0;

                    if (cantidad < 10000) {
                        campo.value = cantidad + 1;
                    }

                    actualizarPedido();

                    document.getElementById("mayorista")
                        .scrollIntoView();

                    campo.focus();
                }
            });

            cuerpo.append(boton);
        }

        tarjeta.append(visual, cuerpo);

        return tarjeta;
    }

    // Búsqueda y filtros combinados.

    function normalizar(texto) {

        return texto
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");
    }

    function mostrarProductos() {

        const termino = normalizar(buscador.value.trim());

        const resultados = productos.filter(producto => {

            const coincideCategoria =
                filtro.value === "todos" ||
                producto.categoria === filtro.value;

            const coincidePresentacion =
                presentacion.value === "todos" ||
                producto.presentacion === presentacion.value;

            const coincideBusqueda = normalizar(
                producto.nombre + " " + producto.descripcion
            ).includes(termino);

            return coincideCategoria &&
                coincidePresentacion &&
                coincideBusqueda;
        });

        contenedor.replaceChildren();

        resultados.forEach(producto => {

            contenedor.append(
                crearTarjeta(producto)
            );
        });

        estado.textContent =
            `${resultados.length} de ${productos.length} productos encontrados`;

        if (resultados.length === 0) {

            contenedor.append(
                crear("p", "", "No se encontraron productos.")
            );
        }
    }

    // Genera los controles de cantidad mayorista.

    function mostrarMayoristas() {

        listaMayorista.replaceChildren();

        productos
            .filter(p => p.categoria === "mayorista")
            .forEach(producto => {

                const fila = crear("article", "pedido-producto");

                const informacion = crear("div", "pedido-info");

                informacion.append(

                    crear("h4", "", producto.nombre),

                    crear(
                        "p",
                        "",
                        producto.peso
                    ),

                    crear(
                        "strong",
                        "",
                        formatearSoles(producto.precio) + " / caja"
                    )
                );

                const campo = crear("div", "cantidad-control");

                const etiqueta = crear(
                    "label",
                    "",
                    "Cantidad de cajas"
                );

                const input = crear("input");

                input.type = "number";
                input.id = "cantidad-" + producto.id;
                input.min = "0";
                input.max = "10000";
                input.step = "1";
                input.value = "0";
                input.inputMode = "numeric";

                etiqueta.htmlFor = input.id;

                input.setAttribute(
                    "aria-label",
                    "Cantidad de " + producto.nombre
                );

                input.addEventListener("input", actualizarPedido);

                campo.append(etiqueta, input);

                fila.append(informacion, campo);

                listaMayorista.append(fila);
            });
    }

    const camposMoneda = {
        subtotal: "subtotal",
        descuento: "descuento",
        baseImponible: "base-imponible",
        igv: "igv",
        total: "total"
    };

    function mostrarTotales(resultado) {

        document.getElementById("total-cajas").textContent =
            resultado.totalCajas;

        document.getElementById("total-unidades").textContent =
            resultado.totalUnidades;

        document.getElementById("descuento-label").textContent =
            `Descuento (${resultado.porcentaje * 100} %)`;

        for (const [propiedad, id] of Object.entries(camposMoneda)) {

            document.getElementById(id).textContent =
                formatearSoles(resultado[propiedad]);
        }

        const detalle = document.getElementById("detalle-pedido");

        detalle.replaceChildren();

        resultado.detalle.forEach(item => {

            const fila = crear("div", "detalle-fila");

            fila.append(

                crear(
                    "span",
                    "",
                    `${item.cantidad} × ${item.nombre}`
                ),

                crear(
                    "strong",
                    "",
                    formatearSoles(item.importe)
                )
            );

            detalle.append(fila);
        });

        imprimir.disabled = resultado.totalCajas === 0;

        if (ultimoTotal !== resultado.total) {

            estadoTotal.textContent =
                "Total actualizado: " +
                formatearSoles(resultado.total);

            ultimoTotal = resultado.total;
        }
    }

    // Recalcula automáticamente al editar cantidades.

    function actualizarPedido() {

        try {

            let cantidadesValidas = true;

            const seleccion = productos
                .filter(p => p.categoria === "mayorista")
                .map(producto => {

                    const campo = document.getElementById(
                        "cantidad-" + producto.id
                    );

                    const cantidad = campo.value;

                    const valido = validarCantidad(cantidad);

                    campo.setAttribute(
                        "aria-invalid",
                        String(!valido)
                    );

                    if (!valido) cantidadesValidas = false;

                    return {
                        ...producto,
                        cantidad
                    };
                });

            if (!cantidadesValidas) {

                throw new Error(
                    "Ingresa cantidades enteras entre 0 y 10000."
                );
            }

            const resultado = calcularPedido(
                seleccion,
                configuracion
            );

            errorPedido.textContent = "";

            mostrarTotales(resultado);

        } catch (error) {

            errorPedido.textContent = error.message;

            imprimir.disabled = true;

            document.getElementById("detalle-pedido")
                .replaceChildren();

            Object.values(camposMoneda).forEach(id => {
                document.getElementById(id).textContent = "—";
            });

            document.getElementById("total-cajas").textContent = "—";
            document.getElementById("total-unidades").textContent = "—";
            document.getElementById("descuento-label").textContent = "Descuento";

            ultimoTotal = null;

            estadoTotal.textContent = "";
        }
    }

    try {

        const respuestas = await Promise.all([

            fetch("data/productos.json"),

            fetch("data/descuentos.json")

        ]);

        if (respuestas.some(respuesta => !respuesta.ok)) {

            throw new Error("No se pudieron cargar los datos.");
        }

        productos = await respuestas[0].json();

        configuracion = await respuestas[1].json();

        const parametros = new URLSearchParams(
            window.location.search
        );

        const linea = parametros.get("linea");

        if (Object.hasOwn(categorias, linea)) {

            filtro.value = linea;
        }

        mostrarProductos();
        mostrarMayoristas();
        actualizarPedido();

        buscador.addEventListener("input", mostrarProductos);

        filtro.addEventListener("change", mostrarProductos);

        presentacion.addEventListener(
            "change",
            mostrarProductos
        );

        document.getElementById("limpiar-filtros")
            .addEventListener("click", () => {

                buscador.value = "";
                filtro.value = "todos";
                presentacion.value = "todos";

                mostrarProductos();
            });

        document.getElementById("limpiar-pedido")
            .addEventListener("click", () => {

                listaMayorista
                    .querySelectorAll("input")
                    .forEach(campo => {

                        campo.value = "0";
                    });

                actualizarPedido();
            });

        imprimir.addEventListener("click", () => {

            if (!imprimir.disabled) window.print();
        });

    } catch (error) {

        estado.textContent =
            "Error al cargar el catálogo. Abre el proyecto con Live Server.";

        errorPedido.textContent =
            "La calculadora no está disponible.";

        console.error(error);
    }

});
