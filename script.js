
"use strict";

/* ==================================================
   REFEREE CONTROL SYSTEM
   TORNEO MOTOLINÍA 2027
   UNIVERSIDAD MOTOLINÍA DEL PEDREGAL
   VERSIÓN 1.1
================================================== */


/* ==================================================
   01. CONFIGURACIÓN GENERAL
================================================== */

const STORAGE_KEY = "motolinia_arbitraje_2027_v1";

const DIAS = [
    "2027-03-10",
    "2027-03-11",
    "2027-03-12",
    "2027-03-13"
];

const COLORES = {
    blue: "#397df5",
    green: "#36d399",
    orange: "#f4b740",
    red: "#f87171",
    cyan: "#38bdf8",
    purple: "#a78bfa",
    gray: "#94a3b8"
};

const $ = id => document.getElementById(id);

let fechaSeleccionada = DIAS[0];
let canchaSeleccionada = "1";
let partidoSeleccionado = null;
let seccionActual = "dashboard";
let arbitroEditando = null;
let marcadorAmpliado = false;

const graficas = {};


/* ==================================================
   02. BASE DE DATOS INICIAL
================================================== */

const datosIniciales = {

    configuracion: {
        tournament: "Torneo Motolinía 2027",
        venue: "Deportivo Juventud",
        startDate: "2027-03-10",
        endDate: "2027-03-13"
    },

    canchas: [
        {
            id: "1",
            nombre: "Cancha 01",
            disciplina: "Fútbol",
            ubicacion: "Zona deportiva"
        },
        {
            id: "2",
            nombre: "Cancha 02",
            disciplina: "Básquetbol",
            ubicacion: "Zona deportiva"
        },
        {
            id: "3",
            nombre: "Cancha 03",
            disciplina: "Voleibol",
            ubicacion: "Zona deportiva"
        },
        {
            id: "4",
            nombre: "Cancha 04",
            disciplina: "Fútbol",
            ubicacion: "Zona deportiva"
        }
    ],

    arbitros: [
        {
            id: "ARB-001",
            nombre: "Árbitro 01",
            disciplina: "Fútbol",
            telefono: "",
            correo: "",
            estado: "Disponible",
            disponibilidad: [...DIAS]
        },
        {
            id: "ARB-002",
            nombre: "Árbitro 02",
            disciplina: "Básquetbol",
            telefono: "",
            correo: "",
            estado: "Disponible",
            disponibilidad: [...DIAS]
        },
        {
            id: "ARB-003",
            nombre: "Árbitro 03",
            disciplina: "Voleibol",
            telefono: "",
            correo: "",
            estado: "Disponible",
            disponibilidad: [...DIAS]
        },
        {
            id: "ARB-004",
            nombre: "Árbitro 04",
            disciplina: "Fútbol",
            telefono: "",
            correo: "",
            estado: "Pendiente",
            disponibilidad: [...DIAS]
        }
    ],

    partidos: [
        {
            id: "PAR-001",
            disciplina: "Fútbol",
            categoria: "Primaria",
            local: "Equipo A",
            visitante: "Equipo B",
            cancha: "1",
            fecha: "2027-03-10",
            inicio: "09:00",
            fin: "09:45",
            estado: "Programado",
            marcadorLocal: 0,
            marcadorVisitante: 0,
            inicioReal: null,
            finReal: null,
            tiempoAcumulado: 0,
            timerInicio: null,
            timerActivo: false
        },
        {
            id: "PAR-002",
            disciplina: "Básquetbol",
            categoria: "Secundaria",
            local: "Equipo C",
            visitante: "Equipo D",
            cancha: "2",
            fecha: "2027-03-10",
            inicio: "09:30",
            fin: "10:15",
            estado: "Programado",
            marcadorLocal: 0,
            marcadorVisitante: 0,
            inicioReal: null,
            finReal: null,
            tiempoAcumulado: 0,
            timerInicio: null,
            timerActivo: false
        },
        {
            id: "PAR-003",
            disciplina: "Voleibol",
            categoria: "Preparatoria",
            local: "Equipo E",
            visitante: "Equipo F",
            cancha: "3",
            fecha: "2027-03-10",
            inicio: "10:00",
            fin: "10:45",
            estado: "Programado",
            marcadorLocal: 0,
            marcadorVisitante: 0,
            inicioReal: null,
            finReal: null,
            tiempoAcumulado: 0,
            timerInicio: null,
            timerActivo: false
        }
    ],

    asignaciones: [
        {
            id: "ASG-001",
            partido: "PAR-001",
            arbitro: "ARB-001",
            funcion: "Árbitro principal",
            observaciones: "",
            confirmacion: "Confirmado"
        },
        {
            id: "ASG-002",
            partido: "PAR-002",
            arbitro: "ARB-002",
            funcion: "Árbitro principal",
            observaciones: "",
            confirmacion: "Confirmado"
        }
    ],

    incidencias: [],

    notificaciones: []

};


/* ==================================================
   03. ALMACENAMIENTO LOCAL
================================================== */

function cargarDatos() {

    try {

        const guardados = localStorage.getItem(STORAGE_KEY);

        if (guardados) {

            const informacion = JSON.parse(guardados);

            const resultado = {
                ...structuredClone(datosIniciales),
                ...informacion
            };

            const colecciones = [
                "canchas",
                "arbitros",
                "partidos",
                "asignaciones",
                "incidencias",
                "notificaciones"
            ];

            for (const nombre of colecciones) {

                if (!Array.isArray(resultado[nombre])) {

                    resultado[nombre] =
                        structuredClone(datosIniciales[nombre]);

                }

            }

            resultado.configuracion = {
                ...datosIniciales.configuracion,
                ...resultado.configuracion
            };

            resultado.partidos.forEach(partido => {

                if (typeof partido.tiempoAcumulado !== "number") {

                    partido.tiempoAcumulado = 0;

                    if (partido.inicioReal) {

                        const inicio = new Date(
                            partido.inicioReal
                        ).getTime();

                        const fin = partido.finReal
                            ? new Date(partido.finReal).getTime()
                            : Date.now();

                        if (Number.isFinite(inicio) &&
                            Number.isFinite(fin)) {

                            partido.tiempoAcumulado =
                                Math.max(0, fin - inicio);

                        }

                    }

                }

                if (typeof partido.timerActivo !== "boolean") {

                    partido.timerActivo =
                        partido.estado === "En juego";

                    partido.timerInicio =
                        partido.timerActivo ? Date.now() : null;

                }

                partido.marcadorLocal =
                    Math.max(0, Number(partido.marcadorLocal) || 0);

                partido.marcadorVisitante =
                    Math.max(0, Number(partido.marcadorVisitante) || 0);

                if (partido.estado !== "En juego") {

                    partido.timerActivo = false;
                    partido.timerInicio = null;

                }

            });

            return resultado;

        }

    } catch (error) {

        console.warn("No se pudieron recuperar los datos.", error);

    }

    return structuredClone(datosIniciales);

}

let datos = cargarDatos();


function guardarDatos() {

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(datos)
        );

        return true;

    } catch (error) {

        console.error("Error de almacenamiento:", error);

        mostrarToast(
            "No se pudieron guardar los cambios en el navegador.",
            "error"
        );

        return false;

    }

}


/* ==================================================
   04. FUNCIONES AUXILIARES
================================================== */

function generarID(prefijo) {

    const codigo = globalThis.crypto?.randomUUID
        ? crypto.randomUUID()
        : Date.now().toString(36) +
          Math.random().toString(36).slice(2);

    return `${prefijo}-${codigo}`;

}


function escaparHTML(valor) {

    return String(valor ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

}


function texto(id, valor) {

    const elemento = $(id);

    if (elemento) {

        elemento.textContent = valor ?? "—";

    }

}


function escuchar(id, evento, funcion) {

    $(id)?.addEventListener(evento, funcion);

}


function deshabilitar(id, estado) {

    if ($(id)) {

        $(id).disabled = estado;

    }

}


function actualizarIconos() {

    try {

        if (window.lucide) {

            window.lucide.createIcons();

        }

    } catch (error) {

        console.warn("No se pudieron cargar los iconos.", error);

    }

}


function formatoFecha(fecha) {

    if (!fecha) return "—";

    const valor = new Date(`${fecha}T12:00:00`);

    if (Number.isNaN(valor.getTime())) return fecha;

    return valor.toLocaleDateString("es-MX", {

        day: "numeric",
        month: "long",
        year: "numeric"

    });

}


function obtenerCancha(id) {

    return datos.canchas.find(
        cancha => String(cancha.id) === String(id)
    );

}


function obtenerArbitro(id) {

    return datos.arbitros.find(
        arbitro => arbitro.id === id
    );

}


function obtenerPartido(id) {

    return datos.partidos.find(
        partido => partido.id === id
    );

}


function partidoActual() {

    return obtenerPartido(partidoSeleccionado);

}


function asignacionesPartido(id) {

    return datos.asignaciones.filter(
        asignacion => asignacion.partido === id
    );

}


function arbitroPrincipal(id) {

    return asignacionesPartido(id).find(
        asignacion =>
            asignacion.funcion === "Árbitro principal"
    );

}


function nombreArbitro(idPartido) {

    const asignacion = arbitroPrincipal(idPartido);

    return asignacion
        ? obtenerArbitro(asignacion.arbitro)?.nombre ||
          "Sin árbitro"
        : "Sin árbitro";

}


function horariosCruzan(inicioA, finA, inicioB, finB) {

    return inicioA < finB && inicioB < finA;

}


function filaVacia(columnas, mensaje) {

    return `
        <tr>
            <td colspan="${columnas}" class="empty-state">
                ${escaparHTML(mensaje)}
            </td>
        </tr>
    `;

}


function actualizarTabla(id, contenido, columnas, mensaje) {

    if ($(id)) {

        $(id).innerHTML =
            contenido || filaVacia(columnas, mensaje);

    }

}


function datosFormulario(formulario) {

    return Object.fromEntries(
        new FormData(formulario).entries()
    );

}


/* ==================================================
   05. NOTIFICACIONES FLOTANTES
================================================== */

function mostrarToast(mensaje, tipo = "success") {

    const contenedor = $("toastContainer");

    if (!contenedor) return;

    const iconos = {

        success: "check-circle",
        error: "circle-alert",
        warning: "triangle-alert",
        info: "info"

    };

    const toast = document.createElement("div");

    toast.className = `toast ${tipo}`;

    toast.innerHTML = `
        <i data-lucide="${iconos[tipo] || "info"}"></i>
        <span>${escaparHTML(mensaje)}</span>
    `;

    contenedor.appendChild(toast);

    actualizarIconos();

    setTimeout(() => {

        toast.remove();

    }, 4000);

}


function agregarNotificacion(mensaje) {

    datos.notificaciones.unshift({

        id: generarID("NOT"),
        mensaje,
        fecha: new Date().toISOString()

    });

    datos.notificaciones =
        datos.notificaciones.slice(0, 100);

}


function renderNotificaciones() {

    const contenedor = $("notificationsList");

    if (!contenedor) return;

    contenedor.innerHTML = datos.notificaciones.length

        ? datos.notificaciones.map(notificacion => `

            <div class="notification-item">

                <strong>
                    ${escaparHTML(notificacion.mensaje)}
                </strong>

                <small>
                    ${escaparHTML(
                        new Date(notificacion.fecha)
                            .toLocaleString("es-MX")
                    )}
                </small>

            </div>

        `).join("")

        : "<p>No hay notificaciones pendientes.</p>";

}


/* ==================================================
   06. RELOJ EN TIEMPO REAL
================================================== */

function actualizarReloj() {

    const hora = new Intl.DateTimeFormat("es-MX", {

        timeZone: "America/Mexico_City",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hourCycle: "h23"

    }).format(new Date());

    texto("reloj", hora);

}


/* ==================================================
   07. NAVEGACIÓN DEL SISTEMA
================================================== */

function cambiarSeccion(seccion) {

    if (!$(seccion)?.classList.contains("page-section")) {

        return;

    }

    if (marcadorAmpliado && seccion !== "dashboard") {

        minimizarMarcador();

    }

    seccionActual = seccion;

    document.querySelectorAll(".page-section")
        .forEach(elemento => {

            const activa = elemento.id === seccion;

            elemento.hidden = !activa;

            elemento.classList.toggle("active", activa);

        });

    document.querySelectorAll(".nav-link[data-section]")
        .forEach(boton => {

            boton.classList.toggle(
                "active",
                boton.dataset.section === seccion
            );

        });

    $("sidebar")?.classList.remove(
        "open",
        "active",
        "show"
    );

    window.scrollTo({

        top: 0,
        behavior: "instant"

    });

    if (seccion === "reportes" ||
        seccion === "dashboard") {

        requestAnimationFrame(actualizarGraficas);

    }

    actualizarIconos();

}


/* ==================================================
   08. VENTANAS EMERGENTES
================================================== */

function abrirModal(id) {

    const modal = $(id);

    if (!modal || modal.open) return;

    modal.showModal();

    actualizarIconos();

}


function cerrarModal(id) {

    const modal = $(id);

    if (modal?.open) {

        modal.close();

    }

}


/* ==================================================
   09. PANTALLA COMPLETA GENERAL
================================================== */

async function pantallaCompletaGeneral() {

    try {

        if (document.fullscreenElement) {

            await document.exitFullscreen();

        } else {

            await document.documentElement.requestFullscreen();

        }

    } catch (error) {

        mostrarToast(
            "El navegador no permite activar pantalla completa.",
            "warning"
        );

    }

}


/* ==================================================
   10. MARCADOR EN PANTALLA COMPLETA
================================================== */

function actualizarBotonMarcador() {

    const boton = $("expandScoreboardBtn");

    if (!boton) return;

    boton.innerHTML = `

        <i data-lucide="${
            marcadorAmpliado ? "minimize" : "maximize"
        }"></i>

        <span id="expandScoreboardText">

            ${
                marcadorAmpliado
                    ? "Minimizar marcador"
                    : "Pantalla completa"
            }

        </span>

    `;

    boton.setAttribute(
        "aria-expanded",
        String(marcadorAmpliado)
    );

    actualizarIconos();

}


async function ampliarMarcador() {

    const panel = $("scoreboardPanel");

    if (!panel) return;

    marcadorAmpliado = true;

    panel.classList.add("scoreboard-expanded");

    document.body.classList.add("scoreboard-open");

    actualizarBotonMarcador();

    try {

        if (panel.requestFullscreen) {

            if (document.fullscreenElement &&
                document.fullscreenElement !== panel) {

                await document.exitFullscreen();

            }

            if (marcadorAmpliado) {

                await panel.requestFullscreen();

            }

        }

    } catch (error) {

        // Si no se permite pantalla completa nativa,
        // se conserva el modo ampliado mediante CSS.

        console.info("Modo ampliado alternativo.");

    }

}


async function minimizarMarcador() {

    marcadorAmpliado = false;

    $("scoreboardPanel")?.classList.remove(
        "scoreboard-expanded"
    );

    document.body.classList.remove("scoreboard-open");

    actualizarBotonMarcador();

    try {

        if (document.fullscreenElement ===
            $("scoreboardPanel")) {

            await document.exitFullscreen();

        }

    } catch (error) {

        console.warn(error);

    }

}


function alternarMarcador() {

    if (marcadorAmpliado) {

        minimizarMarcador();

    } else {

        ampliarMarcador();

    }

}


/* ==================================================
   11. ESTADOS DE LOS ENCUENTROS
================================================== */

function estadoPartido(partido) {

    if (!partido) {

        return {
            texto: "Disponible",
            color: "gray"
        };

    }

    if (partido.estado === "Finalizado") {

        return {
            texto: "Finalizado",
            color: "blue"
        };

    }

    if (partido.estado === "En juego") {

        return {
            texto: "En juego",
            color: "green"
        };

    }

    if (!arbitroPrincipal(partido.id)) {

        return {
            texto: "Sin árbitro",
            color: "red"
        };

    }

    return {
        texto: "Programado",
        color: "orange"
    };

}


function estadoArbitro(arbitro) {

    const activo = datos.asignaciones.some(asignacion =>

        asignacion.arbitro === arbitro.id &&

        obtenerPartido(asignacion.partido)?.estado ===
            "En juego"

    );

    if (activo) return "En cancha";

    if (arbitro.estado === "Pendiente") {

        return "Pendiente";

    }

    if (!(arbitro.disponibilidad || [])
        .includes(fechaSeleccionada)) {

        return "No disponible";

    }

    return "Disponible";

}


function colorEstado(estado) {

    const colores = {

        "Disponible": "green",
        "En cancha": "blue",
        "Pendiente": "orange",
        "No disponible": "gray",
        "Confirmado": "green",
        "Finalizado": "blue",
        "Resuelta": "green",
        "Abierta": "orange",
        "Baja": "gray",
        "Media": "blue",
        "Alta": "orange",
        "Urgente": "red"

    };

    return colores[estado] || "gray";

}


function etiquetaEstado(estado, color) {

    return `
        <span class="status-badge ${
            color || colorEstado(estado)
        }">
            ${escaparHTML(estado)}
        </span>
    `;

}


/* ==================================================
   12. SELECTOR DE JORNADAS
================================================== */

function seleccionarFecha(fecha) {

    if (!DIAS.includes(fecha)) return;

    fechaSeleccionada = fecha;

    partidoSeleccionado = null;

    document.querySelectorAll(".date-button")
        .forEach(boton => {

            const activo = boton.dataset.date === fecha;

            boton.classList.toggle("active", activo);

            boton.setAttribute(
                "aria-pressed",
                String(activo)
            );

        });

    renderizarTodo();

}


/* ==================================================
   13. GRÁFICOS DE CANCHAS
================================================== */

function graficoCancha(disciplina, activo = false) {

    const marcador = activo
        ? `<circle class="referee-marker"
                   cx="160" cy="90" r="7"/>`
        : "";

    if (disciplina === "Fútbol") {

        return `

            <div class="court-graphic football">

                <svg viewBox="0 0 320 180">

                    <rect width="320" height="180"
                          fill="#166534"/>

                    <g fill="#ffffff" opacity=".045">

                        <rect x="40" width="40" height="180"/>
                        <rect x="120" width="40" height="180"/>
                        <rect x="200" width="40" height="180"/>
                        <rect x="280" width="40" height="180"/>

                    </g>

                    <g fill="none" stroke="#ffffff"
                       stroke-width="2">

                        <rect x="15" y="15"
                              width="290" height="150"/>

                        <line x1="160" y1="15"
                              x2="160" y2="165"/>

                        <circle cx="160" cy="90" r="28"/>

                        <rect x="15" y="43"
                              width="55" height="94"/>

                        <rect x="250" y="43"
                              width="55" height="94"/>

                        <rect x="15" y="65"
                              width="23" height="50"/>

                        <rect x="282" y="65"
                              width="23" height="50"/>

                        <rect x="5" y="75"
                              width="10" height="30"/>

                        <rect x="305" y="75"
                              width="10" height="30"/>

                    </g>

                    ${marcador}

                </svg>

            </div>

        `;

    }

    if (disciplina === "Básquetbol") {

        return `

            <div class="court-graphic basketball">

                <svg viewBox="0 0 320 180">

                    <rect width="320" height="180"
                          fill="#b7793c"/>

                    <g fill="#d69a59" opacity=".45">

                        <rect x="0" width="40" height="180"/>
                        <rect x="80" width="40" height="180"/>
                        <rect x="160" width="40" height="180"/>
                        <rect x="240" width="40" height="180"/>

                    </g>

                    <g fill="none" stroke="white"
                       stroke-width="2">

                        <rect x="15" y="15"
                              width="290" height="150"/>

                        <line x1="160" y1="15"
                              x2="160" y2="165"/>

                        <circle cx="160" cy="90" r="25"/>

                        <rect x="15" y="60"
                              width="60" height="60"/>

                        <rect x="245" y="60"
                              width="60" height="60"/>

                        <circle cx="75" cy="90" r="25"/>

                        <circle cx="245" cy="90" r="25"/>

                        <path d="M15 30 Q190 90 15 150"/>

                        <path d="M305 30 Q130 90 305 150"/>

                        <circle cx="30" cy="90" r="6"/>

                        <circle cx="290" cy="90" r="6"/>

                    </g>

                    ${marcador}

                </svg>

            </div>

        `;

    }

    return `

        <div class="court-graphic volleyball">

            <svg viewBox="0 0 320 180">

                <rect width="320" height="180"
                      fill="#1e40af"/>

                <rect x="30" y="25"
                      width="260" height="130"
                      fill="#d97706"/>

                <g stroke="white"
                   stroke-width="2" fill="none">

                    <rect x="30" y="25"
                          width="260" height="130"/>

                    <line x1="160" y1="10"
                          x2="160" y2="170"
                          stroke-width="4"/>

                    <line x1="115" y1="25"
                          x2="115" y2="155"/>

                    <line x1="205" y1="25"
                          x2="205" y2="155"/>

                </g>

                ${marcador}

            </svg>

        </div>

    `;

}


/* ==================================================
   14. MAPA OPERATIVO
================================================== */

function partidosDeCancha(idCancha) {

    return datos.partidos.filter(partido =>

        String(partido.cancha) === String(idCancha) &&

        partido.fecha === fechaSeleccionada

    ).sort((a, b) => a.inicio.localeCompare(b.inicio));

}


function partidoPrincipal(idCancha) {

    const partidos = partidosDeCancha(idCancha);

    return partidos.find(p => p.estado === "En juego") ||

           partidos.find(p => p.estado === "Programado") ||

           partidos[partidos.length - 1] ||

           null;

}


function tarjetaCancha(cancha) {

    const partido = partidoPrincipal(cancha.id);

    const estado = estadoPartido(partido);

    const seleccionada =
        String(cancha.id) === String(canchaSeleccionada);

    return `

        <button type="button"

                class="court-card ${
                    seleccionada ? "selected" : ""
                }"

                data-court="${escaparHTML(cancha.id)}">

            <div class="court-header">

                <div>

                    <h3>${escaparHTML(cancha.nombre)}</h3>

                    <p>${escaparHTML(cancha.disciplina)}</p>

                </div>

                <span class="court-status ${estado.color}">

                    ${estado.texto}

                </span>

            </div>

            ${graficoCancha(
                cancha.disciplina,
                partido?.estado === "En juego"
            )}

            <div class="court-details">

                <span>

                    <i data-lucide="user-round"></i>

                    ${escaparHTML(
                        partido
                            ? nombreArbitro(partido.id)
                            : "Sin encuentro asignado"
                    )}

                </span>

                <span>

                    <i data-lucide="clock"></i>

                    ${
                        partido
                            ? escaparHTML(
                                `${partido.inicio} – ${partido.fin}`
                              )
                            : "Horario disponible"
                    }

                </span>

            </div>

            <div class="court-footer">

                <span>

                    ${
                        partido
                            ? escaparHTML(
                                `${partido.local} vs. ${partido.visitante}`
                              )
                            : "Consultar cancha"
                    }

                </span>

                <i data-lucide="arrow-right"></i>

            </div>

        </button>

    `;

}


function renderCanchas() {

    const contenido = datos.canchas
        .map(tarjetaCancha)
        .join("");

    ["courtsGrid", "allCourtsGrid"].forEach(id => {

        if ($(id)) {

            $(id).innerHTML = contenido ||

                `<p class="empty-state">
                    No hay canchas registradas.
                </p>`;

        }

    });

}


function seleccionarCancha(id) {

    if (!obtenerCancha(id)) return;

    canchaSeleccionada = String(id);

    partidoSeleccionado = null;

    cambiarSeccion("dashboard");

    renderCanchas();

    renderEncuentro();

    actualizarIconos();

}


/* ==================================================
   15. INDICADORES ESTADÍSTICOS
================================================== */

function renderEstadisticas() {

    const activos = datos.arbitros.filter(
        a => estadoArbitro(a) === "En cancha"
    ).length;

    const disponibles = datos.arbitros.filter(
        a => estadoArbitro(a) === "Disponible"
    ).length;

    const pendientes = datos.arbitros.filter(
        a => estadoArbitro(a) === "Pendiente"
    ).length;

    const sinArbitro = datos.partidos.filter(p =>

        p.fecha === fechaSeleccionada &&

        p.estado === "Programado" &&

        !arbitroPrincipal(p.id)

    ).length;

    texto("totalArbitros", datos.arbitros.length);

    texto("arbitrosActivos", activos);

    texto("arbitrosDisponibles", disponibles);

    texto("arbitrosPendientes", pendientes);

    texto("totalPartidos", datos.partidos.length);

    texto("partidosPendientes", sinArbitro);

    texto("chartActive", activos);

    texto("chartAvailable", disponibles);

    texto("chartPending", pendientes);

    texto(
        "incidenciasCount",
        datos.incidencias.filter(
            i => i.estado !== "Resuelta"
        ).length
    );

}


/* ==================================================
   16. CRONÓMETRO INDEPENDIENTE POR PARTIDO
================================================== */

function tiempoTranscurrido(partido) {

    if (!partido) return 0;

    let tiempo = Number(partido.tiempoAcumulado) || 0;

    if (partido.timerActivo && partido.timerInicio) {

        tiempo += Math.max(
            0,
            Date.now() - Number(partido.timerInicio)
        );

    }

    return Math.max(0, tiempo);

}


function formatoCronometro(milisegundos) {

    const totalSegundos =
        Math.floor(milisegundos / 1000);

    const minutos = Math.floor(totalSegundos / 60);

    const segundos = totalSegundos % 60;

    return [

        String(minutos).padStart(2, "0"),

        String(segundos).padStart(2, "0")

    ].join(":");

}


function actualizarCronometro() {

    const partido = partidoActual();

    texto(
        "matchTimer",
        formatoCronometro(tiempoTranscurrido(partido))
    );

    $("matchTimer")?.classList.toggle(

        "timer-paused",

        Boolean(
            partido &&
            partido.estado === "En juego" &&
            !partido.timerActivo
        )

    );

}


function detenerTiempo(partido) {

    partido.tiempoAcumulado =
        tiempoTranscurrido(partido);

    partido.timerActivo = false;

    partido.timerInicio = null;

}


function pausarCronometro() {

    const partido = partidoActual();

    if (!partido ||
        partido.estado !== "En juego" ||
        !partido.timerActivo) return;

    detenerTiempo(partido);

    guardarDatos();

    actualizarControles();

    actualizarCronometro();

    mostrarToast("Cronómetro pausado.", "warning");

}


function reanudarCronometro() {

    const partido = partidoActual();

    if (!partido ||
        partido.estado !== "En juego" ||
        partido.timerActivo) return;

    partido.timerInicio = Date.now();

    partido.timerActivo = true;

    guardarDatos();

    actualizarControles();

    actualizarCronometro();

    mostrarToast("Cronómetro reanudado.");

}


function reiniciarCronometro() {

    const partido = partidoActual();

    if (!partido ||
        partido.estado !== "En juego") return;

    if (!window.confirm(
        "¿Deseas reiniciar el cronómetro a 00:00?"
    )) return;

    partido.tiempoAcumulado = 0;

    partido.timerInicio =
        partido.timerActivo ? Date.now() : null;

    guardarDatos();

    actualizarCronometro();

    mostrarToast("Cronómetro reiniciado.", "info");

}


/* ==================================================
   17. CONTROL DEL MARCADOR
================================================== */

function actualizarMarcador() {

    const partido = partidoActual();

    texto("scoreLocal", partido?.marcadorLocal ?? 0);

    texto(
        "scoreVisitante",
        partido?.marcadorVisitante ?? 0
    );

}


function modificarPuntuacion(equipo, cantidad) {

    const partido = partidoActual();

    if (!partido ||
        partido.estado !== "En juego") return;

    if (!["local", "visitante"].includes(equipo)) return;

    if (![1, -1].includes(cantidad)) return;

    const propiedad = equipo === "local"

        ? "marcadorLocal"

        : "marcadorVisitante";

    partido[propiedad] = Math.max(

        0,

        (Number(partido[propiedad]) || 0) + cantidad

    );

    guardarDatos();

    actualizarMarcador();

    renderResultados();

}


/* ==================================================
   18. CONTROLES DEL ENCUENTRO
================================================== */

function actualizarControles() {

    const partido = partidoActual();

    const existe = Boolean(partido);

    const enJuego = partido?.estado === "En juego";

    const programado = partido?.estado === "Programado";

    const finalizado = partido?.estado === "Finalizado";

    const timerActivo = Boolean(partido?.timerActivo);

    deshabilitar(
        "assignRefereeBtn",
        !existe || !programado
    );

    deshabilitar(
        "startMatchBtn",
        !existe || !programado
    );

    deshabilitar(
        "finishMatchBtn",
        !existe || !enJuego || finalizado
    );

    deshabilitar(
        "reportIncidentBtn",
        !obtenerCancha(canchaSeleccionada)
    );

    deshabilitar(
        "pauseTimerBtn",
        !enJuego || !timerActivo
    );

    deshabilitar(
        "resumeTimerBtn",
        !enJuego || timerActivo
    );

    deshabilitar(
        "resetTimerBtn",
        !enJuego
    );

    document.querySelectorAll("[data-score]")
        .forEach(boton => {

            boton.disabled = !enJuego;

        });

}


/* ==================================================
   19. INFORMACIÓN DEL PARTIDO SELECCIONADO
================================================== */

function renderEncuentro() {

    const cancha = obtenerCancha(canchaSeleccionada);

    const partidos = partidosDeCancha(canchaSeleccionada);

    let partido = partidoActual();

    if (!partido ||

        String(partido.cancha) !==
            String(canchaSeleccionada) ||

        partido.fecha !== fechaSeleccionada) {

        partido = partidoPrincipal(canchaSeleccionada);

    }

    partidoSeleccionado = partido?.id || null;

    const estado = estadoPartido(partido);

    texto(
        "selectedCourt",
        cancha?.nombre || "Seleccionar cancha"
    );

    texto("selectedStatus", estado.texto);

    if ($("selectedStatus")) {

        $("selectedStatus").className =
            `court-status ${estado.color}`;

    }

    texto("teamLocal", partido?.local || "—");

    texto("teamVisitante", partido?.visitante || "—");

    texto(
        "selectedReferee",
        partido ? nombreArbitro(partido.id) : "—"
    );

    texto(
        "selectedCategory",
        partido?.categoria || "—"
    );

    texto(
        "selectedSchedule",
        partido
            ? `${partido.inicio} – ${partido.fin}`
            : "Sin encuentro"
    );

    texto(
        "selectedDate",
        formatoFecha(fechaSeleccionada)
    );

    $("courtMatchSelector")?.remove();

    if (partidos.length > 1 && $("scoreboardPanel")) {

        const selector = document.createElement("select");

        selector.id = "courtMatchSelector";

        selector.setAttribute(
            "aria-label",
            "Seleccionar encuentro"
        );

        selector.innerHTML = partidos.map(p => `

            <option value="${escaparHTML(p.id)}">

                ${escaparHTML(
                    `${p.inicio} | ${p.local} vs. ${p.visitante}`
                )}

            </option>

        `).join("");

        selector.value = partidoSeleccionado;

        selector.addEventListener("change", () => {

            partidoSeleccionado = selector.value;

            renderEncuentro();

        });

        $("scoreboardPanel")
            .querySelector(".match-score")
            ?.before(selector);

    }

    actualizarMarcador();

    actualizarCronometro();

    actualizarControles();

}


/* ==================================================
   20. INICIAR ENCUENTRO
================================================== */

function iniciarEncuentro() {

    const partido = partidoActual();

    if (!partido ||
        partido.estado !== "Programado") return;

    const principal = arbitroPrincipal(partido.id);

    if (!principal) {

        mostrarToast(
            "Primero debes asignar un árbitro principal.",
            "warning"
        );

        return;

    }

    if (principal.confirmacion !== "Confirmado") {

        mostrarToast(
            "La asignación del árbitro debe estar confirmada.",
            "warning"
        );

        return;

    }

    const canchaOcupada = datos.partidos.some(p =>

        p.id !== partido.id &&

        String(p.cancha) === String(partido.cancha) &&

        p.estado === "En juego"

    );

    if (canchaOcupada) {

        mostrarToast(
            "Esta cancha ya tiene un encuentro en juego.",
            "error"
        );

        return;

    }

    const arbitrosAsignados =
        asignacionesPartido(partido.id);

    const arbitroOcupado = arbitrosAsignados.some(a =>

        datos.asignaciones.some(otra =>

            otra.arbitro === a.arbitro &&

            otra.partido !== partido.id &&

            obtenerPartido(otra.partido)?.estado ===
                "En juego"

        )

    );

    if (arbitroOcupado) {

        mostrarToast(
            "Uno de los árbitros está en otro encuentro.",
            "error"
        );

        return;

    }

    partido.estado = "En juego";

    partido.inicioReal = new Date().toISOString();

    partido.finReal = null;

    partido.tiempoAcumulado = 0;

    partido.timerInicio = Date.now();

    partido.timerActivo = true;

    agregarNotificacion(
        `Encuentro iniciado: ${partido.local} vs. ${partido.visitante}`
    );

    guardarDatos();

    renderizarTodo();

    mostrarToast("Encuentro iniciado correctamente.");

}


/* ==================================================
   21. REGISTRO DE RESULTADOS
================================================== */

function abrirResultado(id = "") {

    const formulario = $("resultForm");

    if (!formulario) return;

    formulario.reset();

    actualizarSelectores();

    if (id && $("resultMatch")) {

        $("resultMatch").value = id;

    }

    cargarMarcadorResultado();

    abrirModal("resultModal");

}


function cargarMarcadorResultado() {

    const partido = obtenerPartido(
        $("resultMatch")?.value
    );

    const formulario = $("resultForm");

    if (!formulario) return;

    formulario.elements.local.value =
        partido?.marcadorLocal ?? 0;

    formulario.elements.visitante.value =
        partido?.marcadorVisitante ?? 0;

}


async function finalizarEncuentro() {

    const partido = partidoActual();

    if (!partido ||
        partido.estado !== "En juego") return;

    if (marcadorAmpliado) {

        await minimizarMarcador();

    }

    abrirResultado(partido.id);

}


function guardarResultado(evento) {

    evento.preventDefault();

    const valores = datosFormulario(evento.target);

    const partido = obtenerPartido(valores.partido);

    if (!partido ||
        partido.estado === "Finalizado") return;

    const local = Number(valores.local);

    const visitante = Number(valores.visitante);

    if (!Number.isInteger(local) ||

        !Number.isInteger(visitante) ||

        local < 0 || visitante < 0) {

        mostrarToast("Marcador inválido.", "error");

        return;

    }

    detenerTiempo(partido);

    partido.marcadorLocal = local;

    partido.marcadorVisitante = visitante;

    partido.estado = "Finalizado";

    partido.finReal = new Date().toISOString();

    partido.observaciones =
        valores.observaciones || "";

    agregarNotificacion(

        `Resultado final: ${partido.local} ` +

        `${local} - ${visitante} ${partido.visitante}`

    );

    guardarDatos();

    cerrarModal("resultModal");

    renderizarTodo();

    mostrarToast("Resultado guardado correctamente.");

}


function renderResultados() {

    const contenido = datos.partidos.filter(p =>

        ["En juego", "Finalizado"].includes(p.estado)

    ).map(p => `

        <tr>

            <td>${formatoFecha(p.fecha)}</td>

            <td>${escaparHTML(p.disciplina)}</td>

            <td>${escaparHTML(p.local)}</td>

            <td>

                <strong>

                    ${p.marcadorLocal} - ${p.marcadorVisitante}

                </strong>

            </td>

            <td>${escaparHTML(p.visitante)}</td>

            <td>${escaparHTML(nombreArbitro(p.id))}</td>

            <td>

                ${etiquetaEstado(
                    p.estado,
                    estadoPartido(p).color
                )}

            </td>

        </tr>

    `).join("");

    actualizarTabla(

        "resultsTable",

        contenido,

        7,

        "Todavía no hay resultados registrados."

    );

}


/* ==================================================
   22. GESTIÓN DE ÁRBITROS
================================================== */

function abrirFormularioArbitro(id = null) {

    const formulario = $("refereeForm");

    if (!formulario) return;

    formulario.reset();

    arbitroEditando = id;

    const arbitro = obtenerArbitro(id);

    const titulo = $("refereeModal")
        ?.querySelector(".modal-header h2");

    if (titulo) {

        titulo.textContent = arbitro
            ? "Editar árbitro"
            : "Registrar árbitro";

    }

    if (arbitro) {

        [
            "nombre",
            "disciplina",
            "telefono",
            "correo",
            "estado"
        ].forEach(campo => {

            formulario.elements[campo].value =
                arbitro[campo] || "";

        });

        formulario.querySelectorAll(
            '[name="disponibilidad"]'
        ).forEach(casilla => {

            casilla.checked =
                (arbitro.disponibilidad || [])
                    .includes(casilla.value);

        });

    }

    abrirModal("refereeModal");

}


function guardarArbitro(evento) {

    evento.preventDefault();

    const formulario = evento.target;

    const valores = datosFormulario(formulario);

    const disponibilidad =
        new FormData(formulario)
            .getAll("disponibilidad");

    if (!valores.nombre.trim() ||
        !disponibilidad.length) {

        mostrarToast(
            "Completa el nombre y selecciona una jornada.",
            "warning"
        );

        return;

    }

    const arbitro = {

        id: arbitroEditando || generarID("ARB"),

        nombre: valores.nombre.trim(),

        disciplina: valores.disciplina,

        telefono: valores.telefono || "",

        correo: valores.correo || "",

        estado: valores.estado,

        disponibilidad

    };

    if (arbitroEditando) {

        const conflicto = datos.asignaciones.some(a => {

            if (a.arbitro !== arbitroEditando) return false;

            const p = obtenerPartido(a.partido);

            if (!p || p.estado === "Finalizado") return false;

            return p.disciplina !== arbitro.disciplina ||

                   !disponibilidad.includes(p.fecha);

        });

        if (conflicto) {

            mostrarToast(
                "El cambio entra en conflicto con una asignación.",
                "error"
            );

            return;

        }

        const indice = datos.arbitros.findIndex(
            a => a.id === arbitroEditando
        );

        if (indice >= 0) {

            datos.arbitros[indice] = arbitro;

        }

    } else {

        datos.arbitros.push(arbitro);

    }

    arbitroEditando = null;

    guardarDatos();

    cerrarModal("refereeModal");

    renderizarTodo();

    mostrarToast("Información del árbitro guardada.");

}


function eliminarArbitro(id) {

    if (datos.asignaciones.some(a => a.arbitro === id)) {

        mostrarToast(
            "No puedes eliminar un árbitro con asignaciones.",
            "warning"
        );

        return;

    }

    if (!window.confirm("¿Eliminar este árbitro?")) return;

    datos.arbitros = datos.arbitros.filter(
        a => a.id !== id
    );

    guardarDatos();

    renderizarTodo();

    mostrarToast("Árbitro eliminado.", "info");

}


function renderArbitros() {

    const busqueda = ($("searchReferee")?.value || "")
        .toLowerCase();

    const deporte = $("filterSport")?.value || "";

    const estado = $("filterStatus")?.value || "";

    const contenido = datos.arbitros.filter(a =>

        a.nombre.toLowerCase().includes(busqueda) &&

        (!deporte || a.disciplina === deporte) &&

        (!estado || estadoArbitro(a) === estado)

    ).map(a => `

        <tr>

            <td>${escaparHTML(a.id.slice(0, 12))}</td>

            <td>${escaparHTML(a.nombre)}</td>

            <td>${escaparHTML(a.disciplina)}</td>

            <td>${escaparHTML(a.telefono || "—")}</td>

            <td>

                ${datos.asignaciones.filter(
                    as => as.arbitro === a.id
                ).length}

            </td>

            <td>${etiquetaEstado(estadoArbitro(a))}</td>

            <td>

                <div class="table-actions">

                    <button type="button"
                            class="action-button"
                            data-action="editar-arbitro"
                            data-id="${escaparHTML(a.id)}"
                            aria-label="Editar árbitro">

                        <i data-lucide="pencil"></i>

                    </button>

                    <button type="button"
                            class="action-button danger"
                            data-action="eliminar-arbitro"
                            data-id="${escaparHTML(a.id)}"
                            aria-label="Eliminar árbitro">

                        <i data-lucide="trash-2"></i>

                    </button>

                </div>

            </td>

        </tr>

    `).join("");

    actualizarTabla(

        "refereesTable",

        contenido,

        7,

        "No se encontraron árbitros."

    );

    actualizarIconos();

}


/* ==================================================
   23. REGISTRO DE CANCHAS
================================================== */

function guardarCancha(evento) {

    evento.preventDefault();

    const valores = datosFormulario(evento.target);

    const nombre = valores.nombre.trim();

    if (!nombre) return;

    if (datos.canchas.some(c =>

        c.nombre.toLowerCase() === nombre.toLowerCase()

    )) {

        mostrarToast(
            "Ya existe una cancha con ese nombre.",
            "warning"
        );

        return;

    }

    datos.canchas.push({

        id: generarID("CAN"),

        nombre,

        disciplina: valores.disciplina,

        ubicacion: valores.ubicacion.trim()

    });

    guardarDatos();

    cerrarModal("courtModal");

    evento.target.reset();

    renderizarTodo();

    mostrarToast("Cancha registrada correctamente.");

}


/* ==================================================
   24. PROGRAMACIÓN DE ENCUENTROS
================================================== */

function abrirFormularioPartido() {

    const formulario = $("matchForm");

    if (!formulario) return;

    formulario.reset();

    actualizarSelectores();

    formulario.elements.fecha.value =
        fechaSeleccionada;

    abrirModal("matchModal");

}


function guardarPartido(evento) {

    evento.preventDefault();

    const valores = datosFormulario(evento.target);

    const cancha = obtenerCancha(valores.cancha);

    if (!cancha ||

        cancha.disciplina !== valores.disciplina) {

        mostrarToast(
            "La cancha no corresponde a la disciplina.",
            "error"
        );

        return;

    }

    if (!DIAS.includes(valores.fecha)) {

        mostrarToast(
            "Selecciona una fecha del torneo.",
            "warning"
        );

        return;

    }

    if (valores.inicio >= valores.fin) {

        mostrarToast(
            "La hora de finalización debe ser posterior al inicio.",
            "error"
        );

        return;

    }

    const local = valores.local.trim();

    const visitante = valores.visitante.trim();

    if (!local || !visitante ||

        local.toLowerCase() === visitante.toLowerCase()) {

        mostrarToast(
            "Registra dos equipos diferentes.",
            "warning"
        );

        return;

    }

    const conflicto = datos.partidos.some(p =>

        String(p.cancha) === String(valores.cancha) &&

        p.fecha === valores.fecha &&

        horariosCruzan(

            p.inicio,

            p.fin,

            valores.inicio,

            valores.fin

        )

    );

    if (conflicto) {

        mostrarToast(
            "La cancha ya está reservada en ese horario.",
            "error"
        );

        return;

    }

    datos.partidos.push({

        id: generarID("PAR"),

        disciplina: valores.disciplina,

        categoria: valores.categoria,

        local,

        visitante,

        cancha: valores.cancha,

        fecha: valores.fecha,

        inicio: valores.inicio,

        fin: valores.fin,

        estado: "Programado",

        marcadorLocal: 0,

        marcadorVisitante: 0,

        inicioReal: null,

        finReal: null,

        tiempoAcumulado: 0,

        timerInicio: null,

        timerActivo: false

    });

    guardarDatos();

    cerrarModal("matchModal");

    evento.target.reset();

    renderizarTodo();

    mostrarToast("Encuentro programado correctamente.");

}


function eliminarPartido(id) {

    const partido = obtenerPartido(id);

    if (!partido ||
        partido.estado !== "Programado") {

        mostrarToast(
            "Solo puedes eliminar encuentros programados.",
            "warning"
        );

        return;

    }

    if (!window.confirm(
        "¿Eliminar el encuentro y sus asignaciones?"
    )) return;

    datos.partidos = datos.partidos.filter(
        p => p.id !== id
    );

    datos.asignaciones = datos.asignaciones.filter(
        a => a.partido !== id
    );

    if (partidoSeleccionado === id) {

        partidoSeleccionado = null;

    }

    guardarDatos();

    renderizarTodo();

    mostrarToast("Encuentro eliminado.", "info");

}


function consultarPartido(id) {

    const partido = obtenerPartido(id);

    if (!partido) return;

    canchaSeleccionada = String(partido.cancha);

    seleccionarFecha(partido.fecha);

    partidoSeleccionado = partido.id;

    cambiarSeccion("dashboard");

    renderizarTodo();

    $("scoreboardPanel")?.scrollIntoView({

        behavior: "smooth",

        block: "center"

    });

}


/* ==================================================
   25. AGENDA DEPORTIVA
================================================== */

function renderAgenda() {

    const fecha = $("agendaDate")?.value || "";

    const deporte = $("agendaSport")?.value || "";

    const contenido = datos.partidos.filter(p =>

        (!fecha || p.fecha === fecha) &&

        (!deporte || p.disciplina === deporte)

    ).sort((a, b) =>

        `${a.fecha} ${a.inicio}`
            .localeCompare(`${b.fecha} ${b.inicio}`)

    ).map(p => {

        const estado = estadoPartido(p);

        return `

            <tr>

                <td>${formatoFecha(p.fecha)}</td>

                <td>${escaparHTML(p.inicio)}</td>

                <td>${escaparHTML(p.fin)}</td>

                <td>${escaparHTML(p.disciplina)}</td>

                <td>${escaparHTML(p.categoria)}</td>

                <td>

                    ${escaparHTML(p.local)} vs.

                    ${escaparHTML(p.visitante)}

                </td>

                <td>

                    ${escaparHTML(
                        obtenerCancha(p.cancha)?.nombre || "—"
                    )}

                </td>

                <td>${escaparHTML(nombreArbitro(p.id))}</td>

                <td>

                    ${etiquetaEstado(
                        estado.texto,
                        estado.color
                    )}

                </td>

                <td>

                    <button type="button"
                            class="action-button"
                            data-action="ver-partido"
                            data-id="${escaparHTML(p.id)}">

                        <i data-lucide="eye"></i>

                    </button>

                    ${
                        p.estado === "Programado"

                        ? `

                            <button type="button"
                                    class="action-button danger"
                                    data-action="eliminar-partido"
                                    data-id="${escaparHTML(p.id)}">

                                <i data-lucide="trash-2"></i>

                            </button>

                        `

                        : ""
                    }

                </td>

            </tr>

        `;

    }).join("");

    actualizarTabla(

        "agendaTable",

        contenido,

        10,

        "No hay encuentros programados."

    );

    actualizarIconos();

}


function renderProximosEncuentros() {

    const contenido = datos.partidos.filter(p =>

        p.fecha === fechaSeleccionada &&

        p.estado === "Programado"

    ).sort((a, b) =>

        a.inicio.localeCompare(b.inicio)

    ).slice(0, 10).map(p => {

        const estado = estadoPartido(p);

        return `

            <tr>

                <td>${escaparHTML(p.inicio)}</td>

                <td>${escaparHTML(p.disciplina)}</td>

                <td>

                    ${escaparHTML(p.local)} vs.

                    ${escaparHTML(p.visitante)}

                </td>

                <td>

                    ${escaparHTML(
                        obtenerCancha(p.cancha)?.nombre || "—"
                    )}

                </td>

                <td>${escaparHTML(nombreArbitro(p.id))}</td>

                <td>

                    ${etiquetaEstado(
                        estado.texto,
                        estado.color
                    )}

                </td>

            </tr>

        `;

    }).join("");

    actualizarTabla(

        "upcomingMatches",

        contenido,

        6,

        "No hay próximos encuentros para esta jornada."

    );

}


/* ==================================================
   26. ASIGNACIONES ARBITRALES
================================================== */

function mostrarAlertaAsignacion(mensaje = "") {

    const alerta = $("assignmentAlert");

    if (!alerta) return;

    alerta.hidden = !mensaje;

    alerta.textContent = mensaje;

}


function abrirAsignacion(idPartido = "") {

    $("assignmentForm")?.reset();

    mostrarAlertaAsignacion();

    actualizarSelectores();

    if (idPartido && $("assignmentMatch")) {

        $("assignmentMatch").value = idPartido;

    }

    filtrarArbitrosAsignacion();

    abrirModal("assignmentModal");

}


function filtrarArbitrosAsignacion() {

    const partido = obtenerPartido(
        $("assignmentMatch")?.value
    );

    const arbitros = datos.arbitros.filter(a =>

        a.estado !== "Pendiente" &&

        (!partido ||

            (
                a.disciplina === partido.disciplina &&

                (a.disponibilidad || [])
                    .includes(partido.fecha)
            )

        )

    );

    llenarSelect(

        "assignmentReferee",

        arbitros,

        a => a.id,

        a => `${a.nombre} | ${a.disciplina}`,

        "Seleccionar árbitro"

    );

    mostrarAlertaAsignacion();

}


function guardarAsignacion(evento) {

    evento.preventDefault();

    const valores = datosFormulario(evento.target);

    const partido = obtenerPartido(valores.partido);

    const arbitro = obtenerArbitro(valores.arbitro);

    if (!partido || !arbitro ||

        partido.estado !== "Programado") {

        mostrarAlertaAsignacion(
            "Selecciona un encuentro y un árbitro válidos."
        );

        return;

    }

    if (arbitro.disciplina !== partido.disciplina ||

        !(arbitro.disponibilidad || [])
            .includes(partido.fecha) ||

        arbitro.estado === "Pendiente") {

        mostrarAlertaAsignacion(
            "El árbitro no está disponible para este encuentro."
        );

        return;

    }

    const duplicado = datos.asignaciones.some(a =>

        a.partido === partido.id &&

        a.arbitro === arbitro.id

    );

    if (duplicado) {

        mostrarAlertaAsignacion(
            "Este árbitro ya está asignado al encuentro."
        );

        return;

    }

    if (valores.funcion === "Árbitro principal" &&

        arbitroPrincipal(partido.id)) {

        mostrarAlertaAsignacion(
            "El encuentro ya tiene un árbitro principal."
        );

        return;

    }

    const conflicto = datos.asignaciones.some(a => {

        if (a.arbitro !== arbitro.id) return false;

        const otro = obtenerPartido(a.partido);

        if (!otro || otro.estado === "Finalizado") {

            return false;

        }

        return otro.fecha === partido.fecha &&

            horariosCruzan(

                otro.inicio,

                otro.fin,

                partido.inicio,

                partido.fin

            );

    });

    if (conflicto) {

        mostrarAlertaAsignacion(
            "El árbitro tiene otro encuentro en ese horario."
        );

        return;

    }

    datos.asignaciones.push({

        id: generarID("ASG"),

        partido: partido.id,

        arbitro: arbitro.id,

        funcion: valores.funcion,

        observaciones: valores.observaciones || "",

        confirmacion: "Confirmado"

    });

    agregarNotificacion(

        `${arbitro.nombre} asignado a ` +

        `${partido.local} vs. ${partido.visitante}`

    );

    guardarDatos();

    cerrarModal("assignmentModal");

    renderizarTodo();

    mostrarToast("Asignación arbitral confirmada.");

}


function confirmarAsignacion(id) {

    const asignacion = datos.asignaciones.find(
        a => a.id === id
    );

    if (!asignacion) return;

    asignacion.confirmacion = "Confirmado";

    guardarDatos();

    renderizarTodo();

    mostrarToast("Asignación confirmada.");

}


function eliminarAsignacion(id) {

    const asignacion = datos.asignaciones.find(
        a => a.id === id
    );

    if (!asignacion) return;

    const partido = obtenerPartido(asignacion.partido);

    if (partido?.estado !== "Programado") {

        mostrarToast(
            "No puedes modificar esta asignación.",
            "warning"
        );

        return;

    }

    if (!window.confirm(
        "¿Eliminar esta asignación arbitral?"
    )) return;

    datos.asignaciones = datos.asignaciones.filter(
        a => a.id !== id
    );

    guardarDatos();

    renderizarTodo();

    mostrarToast("Asignación eliminada.", "info");

}


function renderAsignaciones() {

    const contenido = datos.asignaciones.map(a => {

        const partido = obtenerPartido(a.partido);

        const arbitro = obtenerArbitro(a.arbitro);

        if (!partido || !arbitro) return "";

        return `

            <tr>

                <td>

                    <strong>

                        ${escaparHTML(arbitro.nombre)}

                    </strong>

                    <br>

                    <small>

                        ${escaparHTML(a.funcion)}

                    </small>

                </td>

                <td>${escaparHTML(partido.disciplina)}</td>

                <td>

                    ${escaparHTML(
                        obtenerCancha(partido.cancha)?.nombre ||
                        "—"
                    )}

                </td>

                <td>${formatoFecha(partido.fecha)}</td>

                <td>

                    ${escaparHTML(partido.inicio)} –

                    ${escaparHTML(partido.fin)}

                </td>

                <td>

                    ${etiquetaEstado(a.confirmacion)}

                </td>

                <td>

                    ${
                        a.confirmacion !== "Confirmado"

                        ? `

                            <button type="button"
                                    class="action-button"
                                    data-action="confirmar-asignacion"
                                    data-id="${escaparHTML(a.id)}">

                                <i data-lucide="check"></i>

                            </button>

                        `

                        : ""
                    }

                    ${
                        partido.estado === "Programado"

                        ? `

                            <button type="button"
                                    class="action-button danger"
                                    data-action="eliminar-asignacion"
                                    data-id="${escaparHTML(a.id)}">

                                <i data-lucide="trash-2"></i>

                            </button>

                        `

                        : ""
                    }

                </td>

            </tr>

        `;

    }).join("");

    actualizarTabla(

        "assignmentsTable",

        contenido,

        7,

        "No hay asignaciones arbitrales."

    );

}


/* ==================================================
   27. INCIDENCIAS
================================================== */

function abrirIncidencia(idCancha = "") {

    $("incidentForm")?.reset();

    actualizarSelectores();

    if (idCancha && $("incidentCourt")) {

        $("incidentCourt").value = idCancha;

    }

    abrirModal("incidentModal");

}


function guardarIncidencia(evento) {

    evento.preventDefault();

    const valores = datosFormulario(evento.target);

    if (!obtenerCancha(valores.cancha) ||

        !valores.descripcion.trim()) return;

    datos.incidencias.push({

        id: generarID("INC"),

        fecha: fechaSeleccionada,

        registro: new Date().toISOString(),

        cancha: valores.cancha,

        tipo: valores.tipo,

        prioridad: valores.prioridad,

        descripcion: valores.descripcion.trim(),

        estado: "Abierta"

    });

    agregarNotificacion(

        `Nueva incidencia: ${valores.tipo}`

    );

    guardarDatos();

    cerrarModal("incidentModal");

    renderizarTodo();

    mostrarToast("Incidencia registrada.", "warning");

}


function resolverIncidencia(id) {

    const incidencia = datos.incidencias.find(
        i => i.id === id
    );

    if (!incidencia) return;

    incidencia.estado = "Resuelta";

    guardarDatos();

    renderizarTodo();

    mostrarToast("Incidencia resuelta.");

}


function renderIncidencias() {

    const contenido = datos.incidencias.map(i => `

        <tr>

            <td>${escaparHTML(i.id.slice(0, 12))}</td>

            <td>${formatoFecha(i.fecha)}</td>

            <td>

                ${escaparHTML(
                    obtenerCancha(i.cancha)?.nombre || "—"
                )}

            </td>

            <td>${escaparHTML(i.tipo)}</td>

            <td>${escaparHTML(i.descripcion)}</td>

            <td>${etiquetaEstado(i.prioridad)}</td>

            <td>${etiquetaEstado(i.estado)}</td>

            <td>

                ${
                    i.estado !== "Resuelta"

                    ? `

                        <button type="button"
                                class="action-button"
                                data-action="resolver-incidencia"
                                data-id="${escaparHTML(i.id)}">

                            <i data-lucide="check"></i>

                            Resolver

                        </button>

                    `

                    : "—"
                }

            </td>

        </tr>

    `).join("");

    actualizarTabla(

        "incidentsTable",

        contenido,

        8,

        "No hay incidencias registradas."

    );

}


/* ==================================================
   28. SELECTORES DINÁMICOS
================================================== */

function llenarSelect(
    id,
    elementos,
    obtenerValor,
    obtenerEtiqueta,
    placeholder
) {

    const selector = $(id);

    if (!selector) return;

    const valorAnterior = selector.value;

    selector.replaceChildren(
        new Option(placeholder, "")
    );

    elementos.forEach(elemento => {

        selector.add(

            new Option(

                obtenerEtiqueta(elemento),

                obtenerValor(elemento)

            )

        );

    });

    if ([...selector.options].some(
        opcion => opcion.value === valorAnterior
    )) {

        selector.value = valorAnterior;

    }

}


function actualizarSelectores() {

    const etiquetaPartido = p =>

        `${p.fecha.slice(8)} MAR | ${p.inicio} | ` +

        `${p.local} vs. ${p.visitante}`;

    llenarSelect(

        "matchCourt",

        datos.canchas,

        c => c.id,

        c => `${c.nombre} | ${c.disciplina}`,

        "Seleccionar cancha"

    );

    llenarSelect(

        "incidentCourt",

        datos.canchas,

        c => c.id,

        c => c.nombre,

        "Seleccionar cancha"

    );

    llenarSelect(

        "assignmentMatch",

        datos.partidos.filter(
            p => p.estado === "Programado"
        ),

        p => p.id,

        etiquetaPartido,

        "Seleccionar encuentro"

    );

    llenarSelect(

        "resultMatch",

        datos.partidos.filter(
            p => p.estado !== "Finalizado"
        ),

        p => p.id,

        etiquetaPartido,

        "Seleccionar encuentro"

    );

    filtrarArbitrosAsignacion();

}


/* ==================================================
   29. GRÁFICAS ESTADÍSTICAS
================================================== */

function crearGrafica(id, tipo, etiquetas, valores, colores) {

    if (!window.Chart || !$(id)) return;

    const canvas = $(id);

    if (canvas.closest(".page-section")?.hidden) return;

    if (graficas[id]) {

        graficas[id].data.labels = etiquetas;

        graficas[id].data.datasets[0].data = valores;

        graficas[id].data.datasets[0].backgroundColor =
            colores;

        graficas[id].update("none");

        graficas[id].resize();

        return;

    }

    const circular = ["doughnut", "pie"].includes(tipo);

    graficas[id] = new Chart(canvas, {

        type: tipo,

        data: {

            labels: etiquetas,

            datasets: [{

                label: "Total",

                data: valores,

                backgroundColor: colores,

                borderWidth: 0,

                borderRadius: circular ? 0 : 5

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            animation: {

                duration: 350

            },

            plugins: {

                legend: {

                    display: circular,

                    position: "bottom",

                    labels: {

                        color: "#94a3b8",

                        padding: 15,

                        font: {

                            size: 10

                        }

                    }

                }

            },

            ...(tipo === "doughnut"

                ? { cutout: "70%" }

                : {}),

            ...(!circular ? {

                scales: {

                    x: {

                        ticks: {

                            color: "#94a3b8"

                        },

                        grid: {

                            display: false

                        }

                    },

                    y: {

                        beginAtZero: true,

                        ticks: {

                            color: "#94a3b8",

                            precision: 0

                        },

                        grid: {

                            color: "#263750"

                        }

                    }

                }

            } : {})

        }

    });

}


function actualizarGraficas() {

    if (!window.Chart) return;

    const estados = [

        "En cancha",

        "Disponible",

        "Pendiente",

        "No disponible"

    ];

    crearGrafica(

        "refereesChart",

        "doughnut",

        estados,

        estados.map(estado =>

            datos.arbitros.filter(
                a => estadoArbitro(a) === estado
            ).length

        ),

        [

            COLORES.green,

            COLORES.blue,

            COLORES.orange,

            COLORES.gray

        ]

    );

    crearGrafica(

        "matchesChart",

        "bar",

        ["10 MAR", "11 MAR", "12 MAR", "13 MAR"],

        DIAS.map(fecha =>

            datos.partidos.filter(
                p => p.fecha === fecha
            ).length

        ),

        COLORES.blue

    );

    const deportes = [

        "Fútbol",

        "Básquetbol",

        "Voleibol"

    ];

    crearGrafica(

        "sportsChart",

        "doughnut",

        deportes,

        deportes.map(deporte =>

            datos.partidos.filter(p =>

                p.disciplina === deporte &&

                p.fecha === fechaSeleccionada

            ).length

        ),

        [

            COLORES.green,

            COLORES.orange,

            COLORES.cyan

        ]

    );

    crearGrafica(

        "workloadChart",

        "bar",

        datos.arbitros.map(a => a.nombre),

        datos.arbitros.map(a =>

            datos.asignaciones.filter(
                as => as.arbitro === a.id
            ).length

        ),

        COLORES.purple

    );

    crearGrafica(

        "incidentsChart",

        "bar",

        ["10 MAR", "11 MAR", "12 MAR", "13 MAR"],

        DIAS.map(fecha =>

            datos.incidencias.filter(
                i => i.fecha === fecha
            ).length

        ),

        COLORES.red

    );

}


/* ==================================================
   30. EXPORTACIÓN DE REPORTES CSV
================================================== */

function escaparCSV(valor) {

    let cadena = String(valor ?? "");

    // Evita interpretar datos como fórmulas de Excel.

    if (/^[\s]*[=+\-@]/.test(cadena) ||

        /^[\t\r\n]/.test(cadena)) {

        cadena = "'" + cadena;

    }

    return `"${cadena.replace(/"/g, '""')}"`;

}


function exportarReporte() {

    const filas = [

        [

            "Fecha",

            "Disciplina",

            "Categoría",

            "Cancha",

            "Equipo local",

            "Equipo visitante",

            "Árbitro principal",

            "Hora inicio",

            "Hora fin",

            "Marcador local",

            "Marcador visitante",

            "Tiempo transcurrido",

            "Estado"

        ],

        ...datos.partidos.map(p => [

            p.fecha,

            p.disciplina,

            p.categoria,

            obtenerCancha(p.cancha)?.nombre || "",

            p.local,

            p.visitante,

            nombreArbitro(p.id),

            p.inicio,

            p.fin,

            p.marcadorLocal,

            p.marcadorVisitante,

            formatoCronometro(tiempoTranscurrido(p)),

            p.estado

        ])

    ];

    const contenido = filas.map(fila =>

        fila.map(escaparCSV).join(",")

    ).join("\r\n");

    const archivo = new Blob(

        ["\uFEFF", contenido],

        { type: "text/csv;charset=utf-8;" }

    );

    const url = URL.createObjectURL(archivo);

    const enlace = document.createElement("a");

    enlace.href = url;

    enlace.download = "Reporte_Torneo_Motolinia_2027.csv";

    document.body.appendChild(enlace);

    enlace.click();

    enlace.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

    mostrarToast("Reporte exportado correctamente.");

}


/* ==================================================
   31. CONFIGURACIÓN DEL SISTEMA
================================================== */

function cargarConfiguracion() {

    const formulario = $("settingsForm");

    if (!formulario) return;

    Object.entries(datos.configuracion)
        .forEach(([campo, valor]) => {

            if (formulario.elements[campo]) {

                formulario.elements[campo].value = valor;

            }

        });

    const titulo = document.querySelector(".topbar h1");

    if (titulo) {

        titulo.textContent =
            datos.configuracion.tournament.toUpperCase();

    }

    const sede = document.querySelector(

        ".topbar .event-info span:last-child"

    );

    if (sede) {

        sede.innerHTML = `

            <i data-lucide="map-pin"></i>

            ${escaparHTML(datos.configuracion.venue)}

        `;

    }

}


function guardarConfiguracion(evento) {

    evento.preventDefault();

    const valores = datosFormulario(evento.target);

    if (!valores.tournament.trim() ||

        !valores.venue.trim()) return;

    datos.configuracion = {

        tournament: valores.tournament.trim(),

        venue: valores.venue.trim(),

        startDate: DIAS[0],

        endDate: DIAS[DIAS.length - 1]

    };

    guardarDatos();

    cargarConfiguracion();

    actualizarIconos();

    mostrarToast("Configuración actualizada.");

}


/* ==================================================
   32. ACTUALIZACIÓN GENERAL
================================================== */

function renderizarTodo() {

    renderEstadisticas();

    renderCanchas();

    renderEncuentro();

    renderArbitros();

    renderAgenda();

    renderAsignaciones();

    renderResultados();

    renderIncidencias();

    renderProximosEncuentros();

    actualizarSelectores();

    renderNotificaciones();

    try {

        actualizarGraficas();

    } catch (error) {

        console.warn("Error al actualizar gráficas:", error);

    }

    actualizarIconos();

}


/* ==================================================
   33. EVENTOS DE BOTONES Y FORMULARIOS
================================================== */

function configurarEventos() {

    escuchar("menuToggle", "click", () => {

        $("sidebar")?.classList.toggle("open");

    });

    escuchar(
        "fullscreenBtn",
        "click",
        pantallaCompletaGeneral
    );

    escuchar(
        "expandScoreboardBtn",
        "click",
        alternarMarcador
    );

    escuchar(
        "pauseTimerBtn",
        "click",
        pausarCronometro
    );

    escuchar(
        "resumeTimerBtn",
        "click",
        reanudarCronometro
    );

    escuchar(
        "resetTimerBtn",
        "click",
        reiniciarCronometro
    );

    escuchar(
        "startMatchBtn",
        "click",
        iniciarEncuentro
    );

    escuchar(
        "finishMatchBtn",
        "click",
        finalizarEncuentro
    );

    escuchar("assignRefereeBtn", "click", () => {

        abrirAsignacion(partidoSeleccionado);

    });

    escuchar("reportIncidentBtn", "click", () => {

        abrirIncidencia(canchaSeleccionada);

    });

    escuchar("notificationBtn", "click", () => {

        renderNotificaciones();

        abrirModal("notificationsModal");

    });

    escuchar("nuevaAsignacionBtn", "click", () => {

        abrirAsignacion();

    });

    escuchar("createAssignmentBtn", "click", () => {

        abrirAsignacion();

    });

    escuchar("addRefereeBtn", "click", () => {

        abrirFormularioArbitro();

    });

    escuchar("addCourtBtn", "click", () => {

        $("courtForm")?.reset();

        abrirModal("courtModal");

    });

    escuchar(
        "addMatchBtn",
        "click",
        abrirFormularioPartido
    );

    escuchar("addResultBtn", "click", () => {

        abrirResultado();

    });

    escuchar("addIncidentBtn", "click", () => {

        abrirIncidencia();

    });

    escuchar(
        "exportReportBtn",
        "click",
        exportarReporte
    );

    escuchar(
        "searchReferee",
        "input",
        renderArbitros
    );

    escuchar(
        "filterSport",
        "change",
        renderArbitros
    );

    escuchar(
        "filterStatus",
        "change",
        renderArbitros
    );

    escuchar(
        "agendaDate",
        "change",
        renderAgenda
    );

    escuchar(
        "agendaSport",
        "change",
        renderAgenda
    );

    escuchar(
        "assignmentMatch",
        "change",
        filtrarArbitrosAsignacion
    );

    escuchar(
        "resultMatch",
        "change",
        cargarMarcadorResultado
    );

    escuchar(
        "refereeForm",
        "submit",
        guardarArbitro
    );

    escuchar(
        "courtForm",
        "submit",
        guardarCancha
    );

    escuchar(
        "matchForm",
        "submit",
        guardarPartido
    );

    escuchar(
        "assignmentForm",
        "submit",
        guardarAsignacion
    );

    escuchar(
        "resultForm",
        "submit",
        guardarResultado
    );

    escuchar(
        "incidentForm",
        "submit",
        guardarIncidencia
    );

    escuchar(
        "settingsForm",
        "submit",
        guardarConfiguracion
    );


    /* CONTROL DE PANTALLA COMPLETA */

    document.addEventListener(

        "fullscreenchange",

        () => {

            if (document.fullscreenElement ===
                $("scoreboardPanel")) {

                marcadorAmpliado = true;

                actualizarBotonMarcador();

            } else if (

                !document.fullscreenElement &&

                marcadorAmpliado

            ) {

                marcadorAmpliado = false;

                $("scoreboardPanel")?.classList.remove(
                    "scoreboard-expanded"
                );

                document.body.classList.remove(
                    "scoreboard-open"
                );

                actualizarBotonMarcador();

            }

        }

    );


    /* TECLA ESC PARA MINIMIZAR */

    document.addEventListener("keydown", evento => {

        if (evento.key === "Escape" &&

            marcadorAmpliado &&

            !document.fullscreenElement &&

            !document.querySelector("dialog[open]")) {

            minimizarMarcador();

        }

    });


    /* EVENTOS DINÁMICOS */

    document.addEventListener("click", evento => {

        const boton = evento.target.closest("button");

        if (!boton || boton.disabled) return;

        if (boton.dataset.section) {

            cambiarSeccion(boton.dataset.section);

            return;

        }

        if (boton.dataset.go) {

            cambiarSeccion(boton.dataset.go);

            return;

        }

        if (boton.dataset.date) {

            seleccionarFecha(boton.dataset.date);

            return;

        }

        if (boton.dataset.court) {

            seleccionarCancha(boton.dataset.court);

            return;

        }

        if (boton.dataset.close) {

            cerrarModal(boton.dataset.close);

            return;

        }

        if (boton.dataset.score) {

            modificarPuntuacion(

                boton.dataset.score,

                Number(boton.dataset.delta)

            );

            return;

        }

        const id = boton.dataset.id;

        switch (boton.dataset.action) {

            case "editar-arbitro":

                abrirFormularioArbitro(id);

                break;

            case "eliminar-arbitro":

                eliminarArbitro(id);

                break;

            case "ver-partido":

                consultarPartido(id);

                break;

            case "eliminar-partido":

                eliminarPartido(id);

                break;

            case "confirmar-asignacion":

                confirmarAsignacion(id);

                break;

            case "eliminar-asignacion":

                eliminarAsignacion(id);

                break;

            case "resolver-incidencia":

                resolverIncidencia(id);

                break;

        }

    });

}


/* ==================================================
   34. INICIALIZACIÓN DEL SISTEMA
================================================== */

function iniciarSistema() {

    console.log(
        "REFEREE CONTROL SYSTEM V1.1"
    );

    console.log(
        "Universidad Motolinía del Pedregal"
    );

    // El reloj se inicia independientemente
    // de las gráficas y los demás componentes.

    actualizarReloj();

    setInterval(actualizarReloj, 1000);

    setInterval(actualizarCronometro, 250);

    configurarEventos();

    cargarConfiguracion();

    texto(
        "systemStatus",
        "Modo local · Demostración"
    );

    if (!obtenerCancha(canchaSeleccionada)) {

        canchaSeleccionada =
            String(datos.canchas[0]?.id || "");

    }

    cambiarSeccion("dashboard");

    seleccionarFecha(DIAS[0]);

    actualizarBotonMarcador();

    mostrarToast(

        "Sistema de control arbitral iniciado.",

        "success"

    );

}


/* ==================================================
   35. EJECUCIÓN AUTOMÁTICA
================================================== */

if (document.readyState === "loading") {

    document.addEventListener(

        "DOMContentLoaded",

        iniciarSistema,

        { once: true }

    );

} else {

    iniciarSistema();

}


/* ==================================================
   FIN DEL SCRIPT
   REFEREE CONTROL SYSTEM V1.1
================================================== */
