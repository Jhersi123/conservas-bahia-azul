"use strict";
document.addEventListener("DOMContentLoaded", () => {
    const formulario = document.getElementById("form-contacto");
    if (!formulario) return;
    const campos = [...formulario.querySelectorAll("input,select,textarea")];
    const estado = document.getElementById("estado-formulario");
    let intento = false;
    const mensajes = {
        razon: "Ingresa una razón social de al menos 3 caracteres.",
        ruc: "Ingresa exactamente 11 dígitos.",
        persona: "Ingresa un nombre de al menos 3 letras.",
        celular: "Ingresa 9 dígitos y comienza con 9.",
        departamento: "Selecciona un departamento.",
        producto: "Selecciona un producto.",
        cajas: "Ingresa una cantidad entera de 1 a 10000.",
        mensaje: "Escribe un máximo de 500 caracteres."
    };
    function validar(campo) {
        const valor = campo.value.trim();
        let valido = campo.checkValidity();
        if (campo.id === "razon") valido &&= valor.length >= 3;
        if (campo.id === "persona") valido &&= (valor.match(/\p{L}/gu) || []).length >= 3;
        if (campo.id === "ruc") valido &&= /^[0-9]{11}$/.test(valor);
        if (campo.id === "celular") valido &&= /^9[0-9]{8}$/.test(valor);
        if (campo.id === "cajas") valido &&= /^[1-9]\d*$/.test(valor) && Number(valor) <= 10000;
        if (campo.id === "mensaje") valido &&= valor.length <= 500;
        campo.setAttribute("aria-invalid", String(!valido));
        document.getElementById("error-" + campo.id).textContent = valido ? "" : mensajes[campo.id];
        return valido;
    }
    campos.forEach(campo => {
        campo.addEventListener("input", () => {
            estado.textContent = "";
            if (intento) validar(campo);
        });
        campo.addEventListener("change", () => { if (intento) validar(campo); });
    });
    formulario.addEventListener("submit", evento => {
        evento.preventDefault();
        intento = true;
        const invalidos = campos.filter(campo => !validar(campo));
        if (invalidos.length) {
            estado.textContent = "Revisa los campos indicados antes de continuar.";
            invalidos[0].focus();
            return;
        }
        estado.textContent = "Solicitud simulada correctamente. No se han enviado ni almacenado datos.";
        formulario.reset();
        campos.forEach(campo => {
            campo.removeAttribute("aria-invalid");
            document.getElementById("error-" + campo.id).textContent = "";
        });
        intento = false;
        estado.focus();
    });
});
