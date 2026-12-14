// Navegación y seguimiento de las lecturas del campus.
(() => {
    "use strict";
    const cabecera = document.querySelector(".ig-top");
    const menu = cabecera.querySelector(".ig-menu");
    const navegacion = document.getElementById("navegacion-principal");
    function mostrarMenu(abierto) {
        menu.setAttribute("aria-expanded", String(abierto));
        navegacion.classList.toggle("ig-open", abierto);
    }
    menu.addEventListener("click", () => mostrarMenu(menu.getAttribute("aria-expanded") !== "true"));
    document.addEventListener("click", event => {
        if (!cabecera.contains(event.target) || event.target.closest("a")) mostrarMenu(false);
    });
    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
            mostrarMenu(false);
            menu.focus();
        }
    });
    cabecera.addEventListener("focusout", event => {
        if (!cabecera.contains(event.relatedTarget)) mostrarMenu(false);
    });
    const compacto = window.matchMedia("(max-width: 900px)");
    const indices = document.querySelectorAll(".ig-outline");
    function adaptarIndices() {
        indices.forEach(elemento => { elemento.open = !compacto.matches; });
        mostrarMenu(false);
    }
    adaptarIndices();
    compacto.addEventListener("change", adaptarIndices);
    document.documentElement.classList.add("ig-js");

    const anillo = document.querySelector(".ig-ring");
    const modulos = Array.from(document.querySelectorAll(".ig-card[data-module]"));
    function actualizarPortada() {
        if (!anillo) return;
        const lecturas = obtenerProgreso();
        const porcentaje = calcularProgresoGeneral();
        anillo.style.setProperty("--leido", porcentaje + "%");
        modulos.forEach(tarjeta => {
            const marcado = lecturas[tarjeta.dataset.module];
            tarjeta.classList.toggle("ig-done", marcado);
            tarjeta.querySelector(".ig-percent").textContent = marcado ? "100%" : "0%";
        });
        const pendiente = modulos.find(tarjeta => !lecturas[tarjeta.dataset.module]);
        const continuar = document.getElementById("continuar");
        continuar.href = pendiente ? pendiente.href : "evaluaciones.html";
        continuar.textContent = !pendiente ? "Ver evaluaciones" : porcentaje ? "Continuar" : "Comenzar";
        continuar.setAttribute("aria-label", pendiente
            ? continuar.textContent + " en el módulo " + pendiente.dataset.module
            : "Ver evaluaciones del curso");
        if (!almacenamientoDisponible) {
            document.querySelector(".ig-storage").textContent = "El navegador no permite guardar el progreso.";
        }
    }
    function sincronizar() {
        actualizarProgresoModulo();
        actualizarProgresoGeneral();
        actualizarBotonLectura();
        verificarCursoCompleto();
        actualizarPortada();
    }
    document.addEventListener("DOMContentLoaded", actualizarPortada);
    window.addEventListener("pageshow", sincronizar);
    window.addEventListener("storage", event => {
        if (event.key === null || event.key === "progresoGemologia") {
            if (!event.newValue) progresoEnMemoria = {};
            sincronizar();
        }
    });
})();
