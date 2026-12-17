"use strict";
document.addEventListener("DOMContentLoaded", () => {
    // Acordeón: botones nativos, estado anunciado y panel asociado.
    const preguntas = [...document.querySelectorAll(".faq-boton")];
    preguntas.forEach(boton => {
        boton.addEventListener("click", () => {
            const abrir = boton.getAttribute("aria-expanded") !== "true";
            preguntas.forEach(otro => {
                otro.setAttribute("aria-expanded", "false");
                document.getElementById(otro.getAttribute("aria-controls")).hidden = true;
                otro.querySelector("span").textContent = "+";
            });
            if (abrir) {
                boton.setAttribute("aria-expanded", "true");
                document.getElementById(boton.getAttribute("aria-controls")).hidden = false;
                boton.querySelector("span").textContent = "−";
            }
        });
    });

    // Carrusel manual: no cambia sin la intervención del usuario.
    const testimonios = [...document.querySelectorAll("[data-testimonio]")];
    if (testimonios.length) {
        let actual = 0;
        const estado = document.getElementById("testimonio-posicion");
        function mostrar(indice) {
            actual = (indice + testimonios.length) % testimonios.length;
            testimonios.forEach((slide,i) => { slide.hidden = i !== actual; });
            estado.textContent = (actual + 1) + " de " + testimonios.length;
        }
        document.getElementById("testimonio-anterior").addEventListener("click", () => mostrar(actual - 1));
        document.getElementById("testimonio-siguiente").addEventListener("click", () => mostrar(actual + 1));
        document.querySelector(".carrusel").addEventListener("keydown", e => {
            if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                e.preventDefault();
                mostrar(actual + (e.key === "ArrowLeft" ? -1 : 1));
            }
        });
        mostrar(0);
    }

    // Galería modal: el dialog nativo limita el foco al contenido abierto.
    const fotos = [...document.querySelectorAll(".abrir-foto")];
    const visor = document.getElementById("lightbox");
    if (visor && fotos.length) {
        let actual = 0, origen = null;
        const img = document.getElementById("lightbox-img");
        const titulo = document.getElementById("lightbox-titulo");
        const cerrar = document.getElementById("lightbox-cerrar");
        const estado = document.getElementById("lightbox-posicion");
        function mostrar(indice) {
            actual = (indice + fotos.length) % fotos.length;
            const datos = fotos[actual].dataset;
            img.src = datos.src;
            img.alt = datos.alt;
            titulo.textContent = datos.titulo;
            estado.textContent = (actual + 1) + " de " + fotos.length;
        }
        fotos.forEach((foto,i) => foto.addEventListener("click", () => {
            origen = foto;
            mostrar(i);
            visor.showModal();
            document.body.classList.add("modal-abierto");
            cerrar.focus();
        }));
        document.getElementById("lightbox-anterior").addEventListener("click", () => mostrar(actual - 1));
        document.getElementById("lightbox-siguiente").addEventListener("click", () => mostrar(actual + 1));
        cerrar.addEventListener("click", () => visor.close());
        visor.addEventListener("click", e => { if (e.target === visor) visor.close(); });
        visor.addEventListener("keydown", e => {
            if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                e.preventDefault();
                mostrar(actual + (e.key === "ArrowLeft" ? -1 : 1));
            }
        });
        visor.addEventListener("close", () => {
            document.body.classList.remove("modal-abierto");
            origen?.focus();
        });
    }
});
