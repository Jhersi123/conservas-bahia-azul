
"use strict";

document.addEventListener("DOMContentLoaded", () => {

    const botonMenu = document.getElementById("menu-toggle");
    const menu = document.getElementById("menu");

    if (!botonMenu || !menu) return;

    function cerrarMenu() {
        menu.classList.remove("activo");
        botonMenu.setAttribute("aria-expanded", "false");
        botonMenu.setAttribute("aria-label", "Abrir menú");
        botonMenu.textContent = "☰";
    }

    botonMenu.addEventListener("click", () => {

        const abierto = menu.classList.toggle("activo");

        botonMenu.setAttribute(
            "aria-expanded",
            String(abierto)
        );

        botonMenu.setAttribute(
            "aria-label",
            abierto ? "Cerrar menú" : "Abrir menú"
        );

        botonMenu.textContent = abierto ? "✕" : "☰";

    });

    menu.querySelectorAll("a").forEach(enlace => {
        enlace.addEventListener("click", cerrarMenu);
    });

    document.addEventListener("keydown", evento => {
        if (
            evento.key === "Escape" &&
            menu.classList.contains("activo")
        ) {
            cerrarMenu();
            botonMenu.focus();
        }
    });

    window.addEventListener("resize", () => {
        if (window.innerWidth >= 1024) {
            cerrarMenu();
        }
    });

});
