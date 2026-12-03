
/* =====================================================
   REFEREE CONTROL | TORNEO MOTOLINÍA 2027
   UNIVERSIDAD MOTOLINÍA DEL PEDREGAL
   SISTEMA DE GESTIÓN ARBITRAL
===================================================== */

"use strict";

/* =====================================================
   1. CONFIGURACIÓN GENERAL
===================================================== */

const STORAGE_KEY = "motolinia_arbitraje_2027_v1";

const DIAS = [
    "2027-03-10",
    "2027-03-11",
    "2027-03-12",
    "2027-03-13"
];

const COLORES = {
    azul: "#397df5",
    azulClaro: "#75aaff",
    verde: "#36d399",
    naranja: "#f4b740",
    rojo: "#f87171",
    morado: "#a78bfa",
    cyan: "#38bdf8",
    gris: "#94a3b8",
    borde: "#263750",
    texto: "#8c9db7"
};

const $ = (id) => document.getElementById(id);

let fechaSeleccionada = DIAS[0];
let canchaSeleccionada = "1";
let partidoSeleccionado = null;
let seccionActual = "dashboard";

let graficas = {};


/* =====================================================
   2. DATOS INICIALES DE DEMOSTRACIÓN
===================================================== */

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
            finReal: null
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
            finReal: null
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
            finReal: null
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


/* =====================================================
   3. ALMACENAMIENTO LOCAL
===================================================== */

function cargarDatos() {

    try {

        const datosGuardados = localStorage.getItem(STORAGE_KEY);

        if (datosGuardados) {

            const datos = JSON.parse(datosGuardados);

            if (
                Array.isArray(datos.canchas) &&
                Array.isArray(datos.arbitros) &&
                Array.isArray(datos.partidos) &&
                Array.isArray(datos.asignaciones) &&
                Array.isArray(datos.incidencias)
            ) {
                return {
                    ...structuredClone(datosIniciales),
                    ...datos
                };
            }

        }

    } catch (error) {

        console.error("Error al cargar los datos:", error);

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

        console.error("Error al guardar:", error);

        mostrarToast(
            "No se pudieron guardar los datos en el navegador.",
            "error"
        );

        return false;

    }

}


/* =====================================================
   4. FUNCIONES AUXILIARES
===================================================== */

function generarID(prefijo) {

    const identificador = globalThis.crypto?.randomUUID
        ? crypto.randomUUID()
        : Date.now() + "-" + Math.random().toString(36).slice(2);

    return `${prefijo}-${identificador}`;

}

function escaparHTML(valor = "") {

    return String(valor ?? "").replace(/[&<>"']/g, caracter => {

        const entidades = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entidades[caracter];

    });

}

function texto(id, valor) {

    const elemento = $(id);

    if (elemento) {
        elemento.textContent = valor;
    }

}

function actualizarIconos() {

    if (window.lucide) {
        window.lucide.createIcons();
    }

}

function formatoFecha(fecha) {

    if (!fecha) return "—";

    const valor = new Date(fecha + "T12:00:00");

    return valor.toLocaleDateString("es-MX", {
        day: "numeric",
        month: "long"
    });

}

function obtenerCancha(id) {

    return datos.canchas.find(
        cancha => cancha.id === String(id)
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

function asignacionesPartido(id) {

    return datos.asignaciones.filter(
        asignacion => asignacion.partido === id
    );

}

function nombreArbitro(partidoID) {

    const asignaciones = asignacionesPartido(partidoID);

    const nombres = asignaciones.map(asignacion => {

        return obtenerArbitro(asignacion.arbitro)?.nombre
            || "Árbitro no disponible";

    });

    return nombres.length
        ? nombres.join(", ")
        : "Sin asignar";

}

function horariosCruzan(inicioA, finA, inicioB, finB) {

    return inicioA < finB && inicioB < finA;

}

function filaVacia(columnas, mensaje) {

    return `
        <tr>
            <td colspan="${columnas}">
                <div class="empty-state">
                    <i data-lucide="clipboard-list"></i>
                    <p>${escaparHTML(mensaje)}</p>
                </div>
            </td>
        </tr>
    `;

}


/* =====================================================
   5. NOTIFICACIONES
===================================================== */

function mostrarToast(mensaje, tipo = "success") {

    const contenedor = $("toastContainer");

    if (!contenedor) return;

    const iconos = {
        success: "check-circle",
        error: "alert-circle",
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

    setTimeout(() => toast.remove(), 4500);

}

function registrarNotificacion(mensaje) {

    datos.notificaciones.unshift({
        id: generarID("NOT"),
        mensaje,
        fecha: new Date().toISOString()
    });

    datos.notificaciones = datos.notificaciones.slice(0, 100);

}

function renderNotificaciones() {

    $("notificationsList").innerHTML =
        datos.notificaciones.length
            ? datos.notificaciones.map(notificacion => `
                <div>
                    <strong>
                        ${escaparHTML(notificacion.mensaje)}
                    </strong>
                    <p>
                        ${new Date(notificacion.fecha)
                            .toLocaleString("es-MX")}
                    </p>
                </div>
            `).join("")
            : "<p>No hay notificaciones nuevas.</p>";

}


/* =====================================================
   6. NAVEGACIÓN ENTRE MÓDULOS
===================================================== */

function cambiarSeccion(seccion) {

    const destino = $(seccion);

    if (!destino) return;

    seccionActual = seccion;

    document.querySelectorAll(".page-section")
        .forEach(elemento => {

            const activa = elemento.id === seccion;

            elemento.classList.toggle("active", activa);
            elemento.hidden = !activa;

        });

    document.querySelectorAll(".nav-link[data-section]")
        .forEach(boton => {

            boton.classList.toggle(
                "active",
                boton.dataset.section === seccion
            );

        });

    $("sidebar").classList.remove("open");

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

    renderizarTodo();

}

document.querySelectorAll("[data-section]")
    .forEach(boton => {

        boton.addEventListener("click", () => {
            cambiarSeccion(boton.dataset.section);
        });

    });

document.querySelectorAll("[data-go]")
    .forEach(boton => {

        boton.addEventListener("click", () => {
            cambiarSeccion(boton.dataset.go);
        });

    });

$("menuToggle").addEventListener("click", () => {

    $("sidebar").classList.toggle("open");

});

document.addEventListener("click", evento => {

    if (
        window.innerWidth <= 1000 &&
        !$("sidebar").contains(evento.target) &&
        !$("menuToggle").contains(evento.target)
    ) {

        $("sidebar").classList.remove("open");

    }

});


/* =====================================================
   7. RELOJ Y PANTALLA COMPLETA
===================================================== */

function actualizarReloj() {

    texto("reloj", new Date().toLocaleTimeString("es-MX", {
        timeZone: "America/Mexico_City",
        hour12: false
    }));

}

setInterval(actualizarReloj, 1000);

$("fullscreenBtn").addEventListener("click", async () => {

    try {

        if (!document.fullscreenElement) {

            await document.documentElement.requestFullscreen();

        } else {

            await document.exitFullscreen();

        }

    } catch {

        mostrarToast(
            "La pantalla completa no está disponible.",
            "warning"
        );

    }

});


/* =====================================================
   8. VENTANAS MODALES
===================================================== */

function abrirModal(id) {

    const modal = $(id);

    if (modal && !modal.open) {
        modal.showModal();
    }

    actualizarIconos();

}

function cerrarModal(id) {

    const modal = $(id);

    if (modal?.open) {
        modal.close();
    }

}

document.querySelectorAll("[data-close]")
    .forEach(boton => {

        boton.addEventListener("click", () => {
            cerrarModal(boton.dataset.close);
        });

    });

document.querySelectorAll("dialog")
    .forEach(modal => {

        modal.addEventListener("click", evento => {

            if (evento.target === modal) {

                const rect = modal.getBoundingClientRect();

                if (
                    evento.clientX < rect.left ||
                    evento.clientX > rect.right ||
                    evento.clientY < rect.top ||
                    evento.clientY > rect.bottom
                ) {
                    modal.close();
                }

            }

        });

    });


/* =====================================================
   9. ESTADOS DE LOS ENCUENTROS
===================================================== */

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

    if (!asignacionesPartido(partido.id).length) {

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

function etiquetaEstado(partido) {

    const estado = estadoPartido(partido);

    return `
        <span class="court-status ${estado.color}">
            ${estado.texto}
        </span>
    `;

}

function estadoArbitro(arbitro) {

    const activo = datos.asignaciones.some(asignacion => {

        const partido = obtenerPartido(asignacion.partido);

        return asignacion.arbitro === arbitro.id &&
            partido?.estado === "En juego";

    });

    return activo ? "En cancha" : arbitro.estado;

}


/* =====================================================
   10. ESTADÍSTICAS GENERALES
===================================================== */

function actualizarEstadisticas() {

    const total = datos.arbitros.length;

    const activos = datos.arbitros.filter(
        arbitro => estadoArbitro(arbitro) === "En cancha"
    ).length;

    const disponibles = datos.arbitros.filter(
        arbitro => estadoArbitro(arbitro) === "Disponible"
    ).length;

    const pendientes = datos.arbitros.filter(
        arbitro => estadoArbitro(arbitro) === "Pendiente"
    ).length;

    const sinArbitro = datos.partidos.filter(partido => {

        return partido.estado !== "Finalizado" &&
            !asignacionesPartido(partido.id).length;

    }).length;

    texto("totalArbitros", total);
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
            incidencia => incidencia.estado !== "Resuelta"
        ).length
    );

    return {
        activos,
        disponibles,
        pendientes
    };

}


/* =====================================================
   11. GRÁFICOS VECTORIALES DE CANCHAS
===================================================== */

function graficoCancha(disciplina) {

    if (disciplina === "Básquetbol") {

        return `
            <svg viewBox="0 0 320 180"
                 role="img"
                 aria-label="Cancha de básquetbol">

                <rect width="320" height="180"
                      rx="10" fill="#b77b45"/>

                <g stroke="#ffffff"
                   stroke-width="2" fill="none">

                    <rect x="15" y="15"
                          width="290" height="150"/>

                    <line x1="160" y1="15"
                          x2="160" y2="165"/>

                    <circle cx="160" cy="90" r="25"/>

                    <rect x="15" y="60"
                          width="60" height="60"/>

                    <rect x="245" y="60"
                          width="60" height="60"/>

                    <circle cx="75" cy="90" r="22"/>
                    <circle cx="245" cy="90" r="22"/>

                    <path d="M15 25 H40 A75 75 0 0 1 40 155 H15"/>

                    <path d="M305 25 H280 A75 75 0 0 0 280 155 H305"/>

                    <circle cx="34" cy="90" r="5"/>
                    <circle cx="286" cy="90" r="5"/>

                </g>

            </svg>
        `;

    }

    if (disciplina === "Voleibol") {

        return `
            <svg viewBox="0 0 320 180"
                 role="img"
                 aria-label="Cancha de voleibol">

                <rect width="320" height="180"
                      rx="10" fill="#175d8a"/>

                <rect x="25" y="20"
                      width="270" height="140"
                      fill="#ce8b47"/>

                <g stroke="#ffffff"
                   stroke-width="2" fill="none">

                    <rect x="25" y="20"
                          width="270" height="140"/>

                    <line x1="160" y1="20"
                          x2="160" y2="160"/>

                    <line x1="115" y1="20"
                          x2="115" y2="160"/>

                    <line x1="205" y1="20"
                          x2="205" y2="160"/>

                    <line x1="160" y1="5"
                          x2="160" y2="175"
                          stroke-width="5"
                          stroke-dasharray="4 3"/>

                </g>

            </svg>
        `;

    }

    return `
        <svg viewBox="0 0 320 180"
             role="img"
             aria-label="Cancha de fútbol">

            <rect width="320" height="180"
                  rx="10" fill="#17633f"/>

            <g fill="#ffffff" opacity="0.05">

                <rect x="0" width="40" height="180"/>
                <rect x="80" width="40" height="180"/>
                <rect x="160" width="40" height="180"/>
                <rect x="240" width="40" height="180"/>

            </g>

            <g stroke="#ffffff"
               stroke-width="2" fill="none">

                <rect x="15" y="15"
                      width="290" height="150"/>

                <line x1="160" y1="15"
                      x2="160" y2="165"/>

                <circle cx="160" cy="90" r="28"/>

                <rect x="15" y="45"
                      width="55" height="90"/>

                <rect x="250" y="45"
                      width="55" height="90"/>

                <rect x="15" y="67"
                      width="22" height="46"/>

                <rect x="283" y="67"
                      width="22" height="46"/>

                <path d="M70 67 Q95 90 70 113"/>
                <path d="M250 67 Q225 90 250 113"/>

            </g>

            <circle cx="160" cy="90"
                    r="3" fill="#ffffff"/>

        </svg>
    `;

}


/* =====================================================
   12. MAPA OPERATIVO
===================================================== */

function partidosDeCancha(canchaID) {

    return datos.partidos.filter(partido => {

        return partido.cancha === canchaID &&
            partido.fecha === fechaSeleccionada;

    }).sort((a, b) => a.inicio.localeCompare(b.inicio));

}

function partidoPrincipal(canchaID) {

    const partidos = partidosDeCancha(canchaID);

    return partidos.find(p => p.estado === "En juego")
        || partidos.find(p => p.estado !== "Finalizado")
        || partidos[partidos.length - 1]
        || null;

}

function renderCanchas() {

    const contenido = datos.canchas.map(cancha => {

        const partido = partidoPrincipal(cancha.id);
        const estado = estadoPartido(partido);

        return `
            <button
                class="court-card
                ${canchaSeleccionada === cancha.id ? "selected" : ""}"
                data-court="${escaparHTML(cancha.id)}"
                type="button">

                <div class="court-header">

                    <div>
                        <h3>${escaparHTML(cancha.nombre)}</h3>
                        <p>${escaparHTML(cancha.disciplina)}</p>
                    </div>

                    <span class="court-status ${estado.color}">
                        ${estado.texto}
                    </span>

                </div>

                <div class="court-graphic">

                    ${graficoCancha(cancha.disciplina)}

                </div>

                <div class="court-details">

                    <span>
                        <i data-lucide="user-round"></i>
                        ${partido
                            ? escaparHTML(nombreArbitro(partido.id))
                            : "Sin encuentro"}
                    </span>

                    <span>
                        <i data-lucide="clock"></i>
                        ${partido
                            ? `${partido.inicio} - ${partido.fin}`
                            : "Sin horario"}
                    </span>

                </div>

                <div class="court-footer">

                    <span>
                        ${partidosDeCancha(cancha.id).length}
                        encuentros · Ver información
                    </span>

                    <i data-lucide="arrow-up-right"></i>

                </div>

            </button>
        `;

    }).join("");

    $("courtsGrid").innerHTML = contenido;

    $("allCourtsGrid").innerHTML = contenido;

}

function seleccionarCancha(id) {

    canchaSeleccionada = String(id);

    partidoSeleccionado =
        partidoPrincipal(canchaSeleccionada)?.id || null;

    if (seccionActual !== "dashboard") {

        cambiarSeccion("dashboard");

    } else {

        renderizarTodo();

    }

    document.querySelector(".court-information")
        ?.scrollIntoView({
            behavior: "smooth",
            block: "nearest"
        });

}


/* =====================================================
   13. SELECTOR DE JORNADAS
===================================================== */

document.querySelectorAll(".date-button")
    .forEach(boton => {

        boton.addEventListener("click", () => {

            fechaSeleccionada = boton.dataset.date;

            partidoSeleccionado =
                partidoPrincipal(canchaSeleccionada)?.id || null;

            document.querySelectorAll(".date-button")
                .forEach(elemento => {

                    elemento.classList.toggle(
                        "active",
                        elemento === boton
                    );

                });

            $("agendaDate").value = fechaSeleccionada;

            renderizarTodo();

        });

    });


/* =====================================================
   14. DETALLE DEL ENCUENTRO
===================================================== */

function renderEncuentro() {

    const cancha = obtenerCancha(canchaSeleccionada);

    let partido = obtenerPartido(partidoSeleccionado);

    if (
        !partido ||
        partido.cancha !== canchaSeleccionada ||
        partido.fecha !== fechaSeleccionada
    ) {

        partido = partidoPrincipal(canchaSeleccionada);

        partidoSeleccionado = partido?.id || null;

    }

    const estado = estadoPartido(partido);

    texto(
        "selectedCourt",
        cancha
            ? `${cancha.nombre} · ${cancha.disciplina}`
            : "Sin cancha seleccionada"
    );

    $("selectedStatus").className =
        `court-status ${estado.color}`;

    texto("selectedStatus", estado.texto);

    texto("teamLocal", partido?.local || "—");
    texto("teamVisitante", partido?.visitante || "—");

    texto(
        "scoreLocal",
        partido ? partido.marcadorLocal : "—"
    );

    texto(
        "scoreVisitante",
        partido ? partido.marcadorVisitante : "—"
    );

    texto(
        "selectedReferee",
        partido ? nombreArbitro(partido.id) : "Sin encuentro"
    );

    texto("selectedCategory", partido?.categoria || "—");

    texto(
        "selectedSchedule",
        partido ? `${partido.inicio} - ${partido.fin}` : "—"
    );

    texto("selectedDate", formatoFecha(fechaSeleccionada));

    $("assignRefereeBtn").disabled =
        !partido || partido.estado === "Finalizado";

    $("startMatchBtn").disabled =
        !partido ||
        partido.estado !== "Programado" ||
        !asignacionesPartido(partido.id).length;

    $("finishMatchBtn").disabled =
        !partido || partido.estado !== "En juego";

    $("reportIncidentBtn").disabled = !cancha;

    renderSelectorEncuentro();

    actualizarCronometro();

}

function renderSelectorEncuentro() {

    let selector = $("courtMatchSelector");

    if (!selector) {

        selector = document.createElement("select");

        selector.id = "courtMatchSelector";

        selector.setAttribute(
            "aria-label",
            "Seleccionar encuentro de la cancha"
        );

        selector.style.marginBottom = "15px";

        document.querySelector(".match-score")
            .before(selector);

        selector.addEventListener("change", () => {

            partidoSeleccionado = selector.value;

            renderEncuentro();

        });

    }

    const partidos = partidosDeCancha(canchaSeleccionada);

    selector.hidden = partidos.length < 2;

    selector.innerHTML = partidos.map(partido => `
        <option value="${escaparHTML(partido.id)}">
            ${partido.inicio} ·
            ${escaparHTML(partido.local)} vs.
            ${escaparHTML(partido.visitante)}
        </option>
    `).join("");

    selector.value = partidoSeleccionado || "";

}


/* =====================================================
   15. CRONÓMETRO DE PARTIDOS
===================================================== */

function actualizarCronometro() {

    const partido = obtenerPartido(partidoSeleccionado);

    if (!partido?.inicioReal) {

        texto("matchTimer", "00:00");

        return;

    }

    const inicio = new Date(partido.inicioReal).getTime();

    const fin = partido.finReal
        ? new Date(partido.finReal).getTime()
        : Date.now();

    const segundos = Math.max(
        0,
        Math.floor((fin - inicio) / 1000)
    );

    const minutos = Math.floor(segundos / 60);

    const restante = segundos % 60;

    texto(
        "matchTimer",
        `${String(minutos).padStart(2, "0")}:${String(restante).padStart(2, "0")}`
    );

}

setInterval(actualizarCronometro, 1000);

$("startMatchBtn").addEventListener("click", () => {

    const partido = obtenerPartido(partidoSeleccionado);

    if (!partido || partido.estado !== "Programado") return;

    const asignaciones = asignacionesPartido(partido.id);

    if (!asignaciones.length) {

        mostrarToast("Primero debes asignar un árbitro.", "error");

        return;

    }

    const arbitroOcupado = asignaciones.some(asignacion => {

        return datos.asignaciones.some(otra => {

            return otra.arbitro === asignacion.arbitro &&
                otra.partido !== partido.id &&
                obtenerPartido(otra.partido)?.estado === "En juego";

        });

    });

    const canchaOcupada = datos.partidos.some(otro => {

        return otro.id !== partido.id &&
            otro.cancha === partido.cancha &&
            otro.estado === "En juego";

    });

    if (arbitroOcupado || canchaOcupada) {

        mostrarToast(
            "La cancha o algún árbitro ya está en actividad.",
            "error"
        );

        return;

    }

    partido.estado = "En juego";
    partido.inicioReal = new Date().toISOString();
    partido.finReal = null;

    registrarNotificacion(
        `Encuentro iniciado: ${partido.local} vs. ${partido.visitante}`
    );

    guardarDatos();
    renderizarTodo();

    mostrarToast("Encuentro iniciado correctamente.");

});

$("finishMatchBtn").addEventListener("click", () => {

    const partido = obtenerPartido(partidoSeleccionado);

    if (!partido || partido.estado !== "En juego") return;

    prepararResultado(partido.id);

});


/* =====================================================
   16. REGISTRO DE ÁRBITROS
===================================================== */

let arbitroEnEdicion = null;

$("addRefereeBtn").addEventListener("click", () => {

    arbitroEnEdicion = null;

    $("refereeForm").reset();

    $("refereeModal").querySelector("h2").textContent =
        "Registrar árbitro";

    abrirModal("refereeModal");

});

$("refereeForm").addEventListener("submit", evento => {

    evento.preventDefault();

    const formulario = new FormData(evento.target);

    const registro = {

        id: arbitroEnEdicion || generarID("ARB"),

        nombre: formulario.get("nombre").trim(),

        disciplina: formulario.get("disciplina"),

        telefono: formulario.get("telefono").trim(),

        correo: formulario.get("correo").trim(),

        estado: formulario.get("estado"),

        disponibilidad: formulario.getAll("disponibilidad")

    };

    if (!registro.nombre) {

        mostrarToast("Escribe el nombre del árbitro.", "error");

        return;

    }

    if (!registro.disponibilidad.length) {

        mostrarToast(
            "Selecciona al menos una jornada.",
            "warning"
        );

        return;

    }

    if (arbitroEnEdicion) {

        const asignaciones = datos.asignaciones.filter(
            a => a.arbitro === arbitroEnEdicion
        );

        const incompatible = asignaciones.some(a => {

            const partido = obtenerPartido(a.partido);

            return partido &&
                partido.estado !== "Finalizado" &&
                (
                    partido.disciplina !== registro.disciplina ||
                    !registro.disponibilidad.includes(partido.fecha)
                );

        });

        if (incompatible) {

            mostrarToast(
                "El cambio afecta asignaciones pendientes.",
                "error"
            );

            return;

        }

        const indice = datos.arbitros.findIndex(
            arbitro => arbitro.id === arbitroEnEdicion
        );

        datos.arbitros[indice] = registro;

    } else {

        datos.arbitros.push(registro);

    }

    registrarNotificacion(
        `Registro arbitral actualizado: ${registro.nombre}`
    );

    guardarDatos();

    evento.target.reset();

    cerrarModal("refereeModal");

    arbitroEnEdicion = null;

    renderizarTodo();

    mostrarToast("Árbitro guardado correctamente.");

});

function renderArbitros() {

    const busqueda = $("searchReferee").value.toLowerCase();

    const disciplina = $("filterSport").value;

    const estado = $("filterStatus").value;

    const arbitros = datos.arbitros.filter(arbitro => {

        return arbitro.nombre.toLowerCase().includes(busqueda) &&
            (!disciplina || arbitro.disciplina === disciplina) &&
            (!estado || estadoArbitro(arbitro) === estado);

    });

    $("refereesTable").innerHTML = arbitros.length

        ? arbitros.map(arbitro => {

            const total = datos.asignaciones.filter(
                a => a.arbitro === arbitro.id
            ).length;

            const situacion = estadoArbitro(arbitro);

            const color = situacion === "Disponible"
                ? "green"
                : situacion === "En cancha"
                    ? "blue"
                    : "orange";

            return `
                <tr>

                    <td>${escaparHTML(arbitro.id.slice(0, 12))}</td>

                    <td>
                        <strong>${escaparHTML(arbitro.nombre)}</strong>
                    </td>

                    <td>${escaparHTML(arbitro.disciplina)}</td>

                    <td>${escaparHTML(arbitro.telefono || "—")}</td>

                    <td>${total}</td>

                    <td>
                        <span class="court-status ${color}">
                            ${escaparHTML(situacion)}
                        </span>
                    </td>

                    <td>

                        <button class="icon-button"
                            data-action="editar-arbitro"
                            data-id="${escaparHTML(arbitro.id)}"
                            title="Editar">

                            <i data-lucide="pencil"></i>

                        </button>

                        <button class="icon-button"
                            data-action="eliminar-arbitro"
                            data-id="${escaparHTML(arbitro.id)}"
                            title="Eliminar">

                            <i data-lucide="trash-2"></i>

                        </button>

                    </td>

                </tr>
            `;

        }).join("")

        : filaVacia(7, "No se encontraron árbitros.");

}

function editarArbitro(id) {

    const arbitro = obtenerArbitro(id);

    if (!arbitro) return;

    arbitroEnEdicion = id;

    const formulario = $("refereeForm");

    formulario.reset();

    ["nombre", "disciplina", "telefono", "correo", "estado"]
        .forEach(campo => {

            formulario.elements[campo].value = arbitro[campo];

        });

    formulario.querySelectorAll(
        'input[name="disponibilidad"]'
    ).forEach(input => {

        input.checked = arbitro.disponibilidad.includes(input.value);

    });

    $("refereeModal").querySelector("h2").textContent =
        "Editar árbitro";

    abrirModal("refereeModal");

}

function eliminarArbitro(id) {

    if (datos.asignaciones.some(a => a.arbitro === id)) {

        mostrarToast(
            "El árbitro tiene asignaciones registradas.",
            "error"
        );

        return;

    }

    if (!confirm("¿Deseas eliminar este árbitro?")) return;

    datos.arbitros = datos.arbitros.filter(a => a.id !== id);

    guardarDatos();
    renderizarTodo();

    mostrarToast("Árbitro eliminado.");

}

["searchReferee", "filterSport", "filterStatus"]
    .forEach(id => {

        $(id).addEventListener("input", () => {

            renderArbitros();
            actualizarIconos();

        });

    });


/* =====================================================
   17. REGISTRO DE CANCHAS
===================================================== */

$("addCourtBtn").addEventListener("click", () => {

    $("courtForm").reset();

    abrirModal("courtModal");

});

$("courtForm").addEventListener("submit", evento => {

    evento.preventDefault();

    const formulario = new FormData(evento.target);

    const nombre = formulario.get("nombre").trim();

    if (!nombre) {

        mostrarToast("Escribe el nombre de la cancha.", "error");

        return;

    }

    if (datos.canchas.some(c =>

        c.nombre.toLowerCase() === nombre.toLowerCase()

    )) {

        mostrarToast("La cancha ya está registrada.", "error");

        return;

    }

    datos.canchas.push({

        id: generarID("CAN"),

        nombre,

        disciplina: formulario.get("disciplina"),

        ubicacion: formulario.get("ubicacion").trim()

    });

    registrarNotificacion(`Nueva cancha: ${nombre}`);

    guardarDatos();

    cerrarModal("courtModal");

    renderizarTodo();

    mostrarToast("Cancha registrada correctamente.");

});


/* =====================================================
   18. SELECTORES DINÁMICOS
===================================================== */

function llenarSelector(id, opciones, placeholder) {

    const selector = $(id);

    if (!selector) return;

    const anterior = selector.value;

    selector.replaceChildren();

    selector.add(new Option(placeholder, ""));

    opciones.forEach(opcion => {

        selector.add(
            new Option(opcion.texto, opcion.valor)
        );

    });

    if (opciones.some(opcion => opcion.valor === anterior)) {

        selector.value = anterior;

    }

}

function actualizarSelectores() {

    const disciplina = $("matchForm").elements.disciplina.value;

    llenarSelector(
        "matchCourt",
        datos.canchas
            .filter(c => c.disciplina === disciplina)
            .map(c => ({
                valor: c.id,
                texto: `${c.nombre} · ${c.disciplina}`
            })),
        "Seleccionar cancha"
    );

    llenarSelector(
        "incidentCourt",
        datos.canchas.map(c => ({
            valor: c.id,
            texto: c.nombre
        })),
        "Seleccionar cancha"
    );

    llenarSelector(
        "assignmentMatch",
        datos.partidos
            .filter(p => p.estado !== "Finalizado")
            .map(p => ({
                valor: p.id,
                texto: `${formatoFecha(p.fecha)} | ${p.inicio} | ${p.local} vs. ${p.visitante}`
            })),
        "Seleccionar partido"
    );

    llenarSelector(
        "resultMatch",
        datos.partidos.map(p => ({
            valor: p.id,
            texto: `${formatoFecha(p.fecha)} | ${p.local} vs. ${p.visitante}`
        })),
        "Seleccionar encuentro"
    );

    actualizarSelectorArbitros();

}

function actualizarSelectorArbitros() {

    const partido = obtenerPartido($("assignmentMatch").value);

    const arbitros = datos.arbitros.filter(arbitro => {

        if (!partido) return false;

        return arbitro.disciplina === partido.disciplina &&
            arbitro.disponibilidad.includes(partido.fecha) &&
            arbitro.estado !== "Pendiente";

    });

    llenarSelector(
        "assignmentReferee",
        arbitros.map(a => ({
            valor: a.id,
            texto: a.nombre
        })),
        "Seleccionar árbitro"
    );

}

$("assignmentMatch").addEventListener(
    "change",
    actualizarSelectorArbitros
);

$("matchForm").elements.disciplina.addEventListener(
    "change",
    actualizarSelectores
);


/* =====================================================
   19. REGISTRO DE ENCUENTROS
===================================================== */

$("addMatchBtn").addEventListener("click", () => {

    $("matchForm").reset();

    $("matchForm").elements.fecha.value =
        $("agendaDate").value || fechaSeleccionada;

    actualizarSelectores();

    abrirModal("matchModal");

});

$("matchForm").addEventListener("submit", evento => {

    evento.preventDefault();

    const formulario = new FormData(evento.target);

    const partido = {

        id: generarID("PAR"),

        disciplina: formulario.get("disciplina"),

        categoria: formulario.get("categoria"),

        local: formulario.get("local").trim(),

        visitante: formulario.get("visitante").trim(),

        cancha: formulario.get("cancha"),

        fecha: formulario.get("fecha"),

        inicio: formulario.get("inicio"),

        fin: formulario.get("fin"),

        estado: "Programado",

        marcadorLocal: 0,

        marcadorVisitante: 0,

        inicioReal: null,

        finReal: null

    };

    if (
        !partido.local ||
        !partido.visitante ||
        partido.local.toLowerCase() === partido.visitante.toLowerCase()
    ) {

        mostrarToast("Registra dos equipos diferentes.", "error");

        return;

    }

    if (partido.fin <= partido.inicio) {

        mostrarToast(
            "La hora final debe ser posterior al inicio.",
            "error"
        );

        return;

    }

    const cancha = obtenerCancha(partido.cancha);

    if (!cancha || cancha.disciplina !== partido.disciplina) {

        mostrarToast("La cancha no corresponde a la disciplina.", "error");

        return;

    }

    if (!DIAS.includes(partido.fecha)) {

        mostrarToast("Selecciona una fecha del torneo.", "error");

        return;

    }

    const conflicto = datos.partidos.some(otro => {

        return otro.cancha === partido.cancha &&
            otro.fecha === partido.fecha &&
            horariosCruzan(
                otro.inicio,
                otro.fin,
                partido.inicio,
                partido.fin
            );

    });

    if (conflicto) {

        mostrarToast(
            "La cancha ya tiene un partido en ese horario.",
            "error"
        );

        return;

    }

    datos.partidos.push(partido);

    registrarNotificacion(
        `Nuevo encuentro: ${partido.local} vs. ${partido.visitante}`
    );

    guardarDatos();

    cerrarModal("matchModal");

    renderizarTodo();

    mostrarToast("Encuentro registrado correctamente.");

});


/* =====================================================
   20. AGENDA DEPORTIVA
===================================================== */

function renderAgenda() {

    const fecha = $("agendaDate").value;

    const disciplina = $("agendaSport").value;

    const partidos = datos.partidos.filter(partido => {

        return (!fecha || partido.fecha === fecha) &&
            (!disciplina || partido.disciplina === disciplina);

    }).sort((a, b) => {

        return `${a.fecha} ${a.inicio}`
            .localeCompare(`${b.fecha} ${b.inicio}`);

    });

    $("agendaTable").innerHTML = partidos.length

        ? partidos.map(partido => `
            <tr>

                <td>${formatoFecha(partido.fecha)}</td>

                <td>${partido.inicio}</td>

                <td>${partido.fin}</td>

                <td>${escaparHTML(partido.disciplina)}</td>

                <td>${escaparHTML(partido.categoria)}</td>

                <td>
                    ${escaparHTML(partido.local)} vs.
                    ${escaparHTML(partido.visitante)}
                </td>

                <td>
                    ${escaparHTML(
                        obtenerCancha(partido.cancha)?.nombre || "—"
                    )}
                </td>

                <td>${escaparHTML(nombreArbitro(partido.id))}</td>

                <td>${etiquetaEstado(partido)}</td>

                <td>

                    <button class="icon-button"
                        data-action="ver-partido"
                        data-id="${escaparHTML(partido.id)}"
                        title="Ver encuentro">

                        <i data-lucide="eye"></i>

                    </button>

                    <button class="icon-button"
                        data-action="eliminar-partido"
                        data-id="${escaparHTML(partido.id)}"
                        title="Eliminar encuentro">

                        <i data-lucide="trash-2"></i>

                    </button>

                </td>

            </tr>
        `).join("")

        : filaVacia(10, "No hay encuentros programados.");

}

$("agendaDate").addEventListener("change", () => {

    renderAgenda();
    actualizarIconos();

});

$("agendaSport").addEventListener("change", () => {

    renderAgenda();
    actualizarIconos();

});

function renderProximosPartidos() {

    const partidos = datos.partidos.filter(partido => {

        return partido.fecha === fechaSeleccionada &&
            partido.estado !== "Finalizado";

    }).sort((a, b) => a.inicio.localeCompare(b.inicio));

    $("upcomingMatches").innerHTML = partidos.length

        ? partidos.map(partido => `
            <tr>

                <td>${partido.inicio}</td>

                <td>${escaparHTML(partido.disciplina)}</td>

                <td>
                    ${escaparHTML(partido.local)} vs.
                    ${escaparHTML(partido.visitante)}
                </td>

                <td>
                    ${escaparHTML(
                        obtenerCancha(partido.cancha)?.nombre || "—"
                    )}
                </td>

                <td>${escaparHTML(nombreArbitro(partido.id))}</td>

                <td>${etiquetaEstado(partido)}</td>

            </tr>
        `).join("")

        : filaVacia(6, "No hay encuentros pendientes para esta jornada.");

}


/* =====================================================
   21. ASIGNACIONES ARBITRALES
===================================================== */

function prepararAsignacion(partidoID = "") {

    $("assignmentForm").reset();

    $("assignmentAlert").hidden = true;

    actualizarSelectores();

    $("assignmentMatch").value = partidoID;

    actualizarSelectorArbitros();

    abrirModal("assignmentModal");

}

$("nuevaAsignacionBtn").addEventListener("click", () => {

    prepararAsignacion();

});

$("createAssignmentBtn").addEventListener("click", () => {

    prepararAsignacion();

});

$("assignRefereeBtn").addEventListener("click", () => {

    prepararAsignacion(partidoSeleccionado);

});

function errorAsignacion(mensaje) {

    const alerta = $("assignmentAlert");

    alerta.textContent = mensaje;

    alerta.hidden = false;

}

$("assignmentForm").addEventListener("submit", evento => {

    evento.preventDefault();

    $("assignmentAlert").hidden = true;

    const formulario = new FormData(evento.target);

    const partido = obtenerPartido(formulario.get("partido"));

    const arbitro = obtenerArbitro(formulario.get("arbitro"));

    const funcion = formulario.get("funcion");

    if (!partido || !arbitro) {

        errorAsignacion("Selecciona un partido y un árbitro.");

        return;

    }

    if (partido.estado === "Finalizado") {

        errorAsignacion("El encuentro ya finalizó.");

        return;

    }

    if (arbitro.disciplina !== partido.disciplina) {

        errorAsignacion(
            "El árbitro no pertenece a esta disciplina."
        );

        return;

    }

    if (!arbitro.disponibilidad.includes(partido.fecha)) {

        errorAsignacion(
            "El árbitro no está disponible para esta jornada."
        );

        return;

    }

    if (arbitro.estado === "Pendiente") {

        errorAsignacion(
            "El árbitro todavía no confirma su disponibilidad."
        );

        return;

    }

    const duplicado = datos.asignaciones.some(asignacion => {

        return asignacion.partido === partido.id &&
            asignacion.arbitro === arbitro.id;

    });

    if (duplicado) {

        errorAsignacion(
            "El árbitro ya está asignado a este encuentro."
        );

        return;

    }

    const principalExistente = datos.asignaciones.some(a => {

        return a.partido === partido.id &&
            a.funcion === "Árbitro principal";

    });

    if (funcion === "Árbitro principal" && principalExistente) {

        errorAsignacion(
            "El partido ya tiene árbitro principal. Elimina la asignación anterior para sustituirlo."
        );

        return;

    }

    const conflicto = datos.asignaciones.some(asignacion => {

        if (asignacion.arbitro !== arbitro.id) return false;

        const otro = obtenerPartido(asignacion.partido);

        if (!otro || otro.estado === "Finalizado") return false;

        return otro.fecha === partido.fecha &&
            horariosCruzan(
                otro.inicio,
                otro.fin,
                partido.inicio,
                partido.fin
            );

    });

    if (conflicto) {

        errorAsignacion(
            "Conflicto de horarios: este árbitro ya tiene otro encuentro asignado."
        );

        return;

    }

    datos.asignaciones.push({

        id: generarID("ASG"),

        partido: partido.id,

        arbitro: arbitro.id,

        funcion,

        observaciones: formulario.get("observaciones").trim(),

        confirmacion: "Pendiente"

    });

    registrarNotificacion(
        `${arbitro.nombre} asignado a ${partido.local} vs. ${partido.visitante}`
    );

    guardarDatos();

    cerrarModal("assignmentModal");

    renderizarTodo();

    mostrarToast("Asignación arbitral registrada.");

});

function renderAsignaciones() {

    $("assignmentsTable").innerHTML = datos.asignaciones.length

        ? datos.asignaciones.map(asignacion => {

            const partido = obtenerPartido(asignacion.partido);

            const arbitro = obtenerArbitro(asignacion.arbitro);

            if (!partido || !arbitro) return "";

            return `
                <tr>

                    <td>
                        <strong>${escaparHTML(arbitro.nombre)}</strong>
                        <br>
                        <small>${escaparHTML(asignacion.funcion)}</small>
                    </td>

                    <td>${escaparHTML(partido.disciplina)}</td>

                    <td>
                        ${escaparHTML(
                            obtenerCancha(partido.cancha)?.nombre || "—"
                        )}
                    </td>

                    <td>${formatoFecha(partido.fecha)}</td>

                    <td>${partido.inicio} - ${partido.fin}</td>

                    <td>
                        <span class="court-status
                            ${asignacion.confirmacion === "Confirmado"
                                ? "green"
                                : "orange"}">

                            ${escaparHTML(asignacion.confirmacion)}

                        </span>
                    </td>

                    <td>

                        <button class="icon-button"
                            data-action="confirmar-asignacion"
                            data-id="${escaparHTML(asignacion.id)}"
                            title="Confirmar asistencia">

                            <i data-lucide="check"></i>

                        </button>

                        <button class="icon-button"
                            data-action="eliminar-asignacion"
                            data-id="${escaparHTML(asignacion.id)}"
                            title="Eliminar asignación">

                            <i data-lucide="trash-2"></i>

                        </button>

                    </td>

                </tr>
            `;

        }).join("")

        : filaVacia(7, "No hay asignaciones registradas.");

}


/* =====================================================
   22. RESULTADOS Y MARCADORES
===================================================== */

function prepararResultado(partidoID = "") {

    $("resultForm").reset();

    actualizarSelectores();

    $("resultMatch").value = partidoID;

    cargarMarcador();

    abrirModal("resultModal");

}

function cargarMarcador() {

    const partido = obtenerPartido($("resultMatch").value);

    const formulario = $("resultForm");

    formulario.elements.local.value =
        partido?.marcadorLocal ?? 0;

    formulario.elements.visitante.value =
        partido?.marcadorVisitante ?? 0;

    formulario.elements.observaciones.value =
        partido?.observaciones || "";

}

$("resultMatch").addEventListener("change", cargarMarcador);

$("addResultBtn").addEventListener("click", () => {

    prepararResultado();

});

$("resultForm").addEventListener("submit", evento => {

    evento.preventDefault();

    const formulario = new FormData(evento.target);

    const partido = obtenerPartido(formulario.get("partido"));

    if (!partido) return;

    const local = Number(formulario.get("local"));

    const visitante = Number(formulario.get("visitante"));

    if (
        !Number.isInteger(local) ||
        !Number.isInteger(visitante) ||
        local < 0 ||
        visitante < 0
    ) {

        mostrarToast("Marcador no válido.", "error");

        return;

    }

    partido.marcadorLocal = local;

    partido.marcadorVisitante = visitante;

    partido.observaciones = formulario.get("observaciones");

    partido.estado = "Finalizado";

    partido.finReal = partido.finReal || new Date().toISOString();

    registrarNotificacion(
        `Resultado final: ${partido.local} ${local} - ${visitante} ${partido.visitante}`
    );

    guardarDatos();

    cerrarModal("resultModal");

    renderizarTodo();

    mostrarToast("Resultado guardado correctamente.");

});

function renderResultados() {

    const partidos = datos.partidos.filter(
        partido => partido.estado === "Finalizado"
    );

    $("resultsTable").innerHTML = partidos.length

        ? partidos.map(partido => `
            <tr>

                <td>${formatoFecha(partido.fecha)}</td>

                <td>${escaparHTML(partido.disciplina)}</td>

                <td>${escaparHTML(partido.local)}</td>

                <td>
                    <strong style="color: #75aaff; font-size: 17px">
                        ${partido.marcadorLocal} :
                        ${partido.marcadorVisitante}
                    </strong>
                </td>

                <td>${escaparHTML(partido.visitante)}</td>

                <td>${escaparHTML(nombreArbitro(partido.id))}</td>

                <td>${etiquetaEstado(partido)}</td>

            </tr>
        `).join("")

        : filaVacia(7, "Todavía no hay resultados registrados.");

}


/* =====================================================
   23. CONTROL DE INCIDENCIAS
===================================================== */

function prepararIncidencia(canchaID = "") {

    $("incidentForm").reset();

    actualizarSelectores();

    $("incidentCourt").value = canchaID;

    abrirModal("incidentModal");

}

$("addIncidentBtn").addEventListener("click", () => {

    prepararIncidencia();

});

$("reportIncidentBtn").addEventListener("click", () => {

    prepararIncidencia(canchaSeleccionada);

});

$("incidentForm").addEventListener("submit", evento => {

    evento.preventDefault();

    const formulario = new FormData(evento.target);

    const incidencia = {

        id: generarID("INC"),

        fecha: fechaSeleccionada,

        fechaRegistro: new Date().toISOString(),

        cancha: formulario.get("cancha"),

        tipo: formulario.get("tipo"),

        prioridad: formulario.get("prioridad"),

        descripcion: formulario.get("descripcion").trim(),

        estado: "Pendiente"

    };

    if (!incidencia.descripcion) {

        mostrarToast("Describe la incidencia.", "error");

        return;

    }

    datos.incidencias.push(incidencia);

    registrarNotificacion(
        `Nueva incidencia: ${incidencia.tipo}`
    );

    guardarDatos();

    cerrarModal("incidentModal");

    renderizarTodo();

    mostrarToast("Incidencia registrada.", "warning");

});

function renderIncidencias() {

    $("incidentsTable").innerHTML = datos.incidencias.length

        ? datos.incidencias.map(incidencia => {

            const color = ["Alta", "Urgente"]
                .includes(incidencia.prioridad)
                ? "red"
                : "orange";

            return `
                <tr>

                    <td>${escaparHTML(incidencia.id.slice(0, 12))}</td>

                    <td>${formatoFecha(incidencia.fecha)}</td>

                    <td>
                        ${escaparHTML(
                            obtenerCancha(incidencia.cancha)?.nombre || "—"
                        )}
                    </td>

                    <td>${escaparHTML(incidencia.tipo)}</td>

                    <td style="white-space: normal; min-width: 180px">
                        ${escaparHTML(incidencia.descripcion)}
                    </td>

                    <td>
                        <span class="court-status ${color}">
                            ${escaparHTML(incidencia.prioridad)}
                        </span>
                    </td>

                    <td>
                        <span class="court-status
                            ${incidencia.estado === "Resuelta"
                                ? "green"
                                : "orange"}">

                            ${escaparHTML(incidencia.estado)}

                        </span>
                    </td>

                    <td>

                        <button class="icon-button"
                            data-action="resolver-incidencia"
                            data-id="${escaparHTML(incidencia.id)}"
                            title="Marcar como resuelta">

                            <i data-lucide="check-circle"></i>

                        </button>

                    </td>

                </tr>
            `;

        }).join("")

        : filaVacia(8, "No hay incidencias registradas.");

}


/* =====================================================
   24. GRÁFICAS DINÁMICAS CON CHART.JS
===================================================== */

function crearGrafica(id, configuracion) {

    if (!window.Chart || !$(id)) return;

    if (graficas[id]) {

        graficas[id].destroy();

    }

    graficas[id] = new Chart($(id), configuracion);

}

function opcionesBarras() {

    return {

        responsive: true,

        maintainAspectRatio: false,

        plugins: {

            legend: {
                labels: {
                    color: COLORES.texto,
                    usePointStyle: true
                }
            }

        },

        scales: {

            x: {

                ticks: {
                    color: COLORES.texto
                },

                grid: {
                    display: false
                }

            },

            y: {

                beginAtZero: true,

                ticks: {
                    color: COLORES.texto,
                    precision: 0
                },

                grid: {
                    color: COLORES.borde
                }

            }

        }

    };

}

function renderGraficas() {

    if (!window.Chart) return;

    Chart.defaults.font.family = "Inter, sans-serif";

    Chart.defaults.color = COLORES.texto;

    const estadisticas = actualizarEstadisticas();

    if (seccionActual === "dashboard") {

        crearGrafica("refereesChart", {

            type: "doughnut",

            data: {

                labels: [
                    "En cancha",
                    "Disponibles",
                    "Pendientes"
                ],

                datasets: [{

                    data: [
                        estadisticas.activos,
                        estadisticas.disponibles,
                        estadisticas.pendientes
                    ],

                    backgroundColor: [
                        COLORES.verde,
                        COLORES.azul,
                        COLORES.naranja
                    ],

                    borderWidth: 0,

                    spacing: 4,

                    hoverOffset: 10

                }]

            },

            options: {

                responsive: true,

                maintainAspectRatio: false,

                cutout: "75%",

                plugins: {

                    legend: {
                        display: false
                    }

                }

            }

        });

        crearGrafica("matchesChart", {

            type: "bar",

            data: {

                labels: [
                    "10 MAR",
                    "11 MAR",
                    "12 MAR",
                    "13 MAR"
                ],

                datasets: [

                    {

                        label: "Programados",

                        data: DIAS.map(fecha => {

                            return datos.partidos.filter(
                                p => p.fecha === fecha
                            ).length;

                        }),

                        backgroundColor: COLORES.azul,

                        borderRadius: 6

                    },

                    {

                        label: "Con árbitro",

                        data: DIAS.map(fecha => {

                            return datos.partidos.filter(p => {

                                return p.fecha === fecha &&
                                    asignacionesPartido(p.id).length;

                            }).length;

                        }),

                        backgroundColor: COLORES.verde,

                        borderRadius: 6

                    }

                ]

            },

            options: opcionesBarras()

        });

        const disciplinas = [
            "Fútbol",
            "Básquetbol",
            "Voleibol"
        ];

        crearGrafica("sportsChart", {

            type: "doughnut",

            data: {

                labels: disciplinas,

                datasets: [{

                    data: disciplinas.map(disciplina => {

                        return datos.partidos.filter(
                            p => p.disciplina === disciplina
                        ).length;

                    }),

                    backgroundColor: [
                        COLORES.verde,
                        COLORES.naranja,
                        COLORES.cyan
                    ],

                    borderWidth: 0,

                    spacing: 4

                }]

            },

            options: {

                responsive: true,

                maintainAspectRatio: false,

                cutout: "60%",

                plugins: {

                    legend: {

                        position: "bottom",

                        labels: {
                            usePointStyle: true,
                            padding: 15
                        }

                    }

                }

            }

        });

    }

    if (seccionActual === "reportes") {

        crearGrafica("workloadChart", {

            type: "bar",

            data: {

                labels: datos.arbitros.map(a => a.nombre),

                datasets: [{

                    label: "Partidos asignados",

                    data: datos.arbitros.map(arbitro => {

                        return datos.asignaciones.filter(
                            a => a.arbitro === arbitro.id
                        ).length;

                    }),

                    backgroundColor: COLORES.azul,

                    borderRadius: 6

                }]

            },

            options: opcionesBarras()

        });

        crearGrafica("incidentsChart", {

            type: "bar",

            data: {

                labels: ["10 MAR", "11 MAR", "12 MAR", "13 MAR"],

                datasets: [{

                    label: "Incidencias",

                    data: DIAS.map(fecha => {

                        return datos.incidencias.filter(
                            i => i.fecha === fecha
                        ).length;

                    }),

                    backgroundColor: COLORES.rojo,

                    borderRadius: 6

                }]

            },

            options: opcionesBarras()

        });

    }

}


/* =====================================================
   25. EXPORTACIÓN DE REPORTES CSV
===================================================== */

function escaparCSV(valor) {

    let texto = String(valor ?? "");

    // Evitar que Excel interprete los datos como fórmulas.
    if (/^[\s]*[=+\-@]/.test(texto)) {

        texto = "'" + texto;

    }

    return `"${texto.replace(/"/g, '""')}"`;

}

function descargarCSV(nombre, filas) {

    const contenido = "\uFEFF" + filas.map(fila => {

        return fila.map(escaparCSV).join(",");

    }).join("\r\n");

    const archivo = new Blob(
        [contenido],
        { type: "text/csv;charset=utf-8;" }
    );

    const enlace = document.createElement("a");

    const url = URL.createObjectURL(archivo);

    enlace.href = url;

    enlace.download = nombre;

    document.body.appendChild(enlace);

    enlace.click();

    enlace.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

}

$("exportReportBtn").addEventListener("click", () => {

    const filas = [[

        "Fecha",
        "Disciplina",
        "Categoría",
        "Cancha",
        "Equipo local",
        "Equipo visitante",
        "Inicio",
        "Fin",
        "Árbitros",
        "Estado",
        "Marcador local",
        "Marcador visitante"

    ]];

    datos.partidos.forEach(partido => {

        filas.push([

            partido.fecha,

            partido.disciplina,

            partido.categoria,

            obtenerCancha(partido.cancha)?.nombre,

            partido.local,

            partido.visitante,

            partido.inicio,

            partido.fin,

            nombreArbitro(partido.id),

            estadoPartido(partido).texto,

            partido.estado === "Finalizado"
                ? partido.marcadorLocal : "",

            partido.estado === "Finalizado"
                ? partido.marcadorVisitante : ""

        ]);

    });

    descargarCSV(
        "Reporte_Arbitral_Motolinia_2027.csv",
        filas
    );

    mostrarToast("Reporte exportado correctamente.");

});


/* =====================================================
   26. CONFIGURACIÓN GENERAL
===================================================== */

function aplicarConfiguracion() {

    const configuracion = datos.configuracion;

    const formulario = $("settingsForm");

    Object.entries(configuracion).forEach(([campo, valor]) => {

        if (formulario.elements[campo]) {

            formulario.elements[campo].value = valor;

        }

    });

    document.querySelector(".topbar h1").textContent =
        configuracion.tournament.toUpperCase();

    document.title =
        `Referee Control | ${configuracion.tournament}`;

    const sede = document.querySelector(
        ".event-info span:last-child"
    );

    sede.innerHTML = `
        <i data-lucide="map-pin"></i>
        ${escaparHTML(configuracion.venue)}
    `;

    // Esta versión conserva las cuatro jornadas oficiales.
    formulario.elements.startDate.readOnly = true;
    formulario.elements.endDate.readOnly = true;

}

$("settingsForm").addEventListener("submit", evento => {

    evento.preventDefault();

    const formulario = new FormData(evento.target);

    const nombre = formulario.get("tournament").trim();

    const sede = formulario.get("venue").trim();

    if (!nombre || !sede) {

        mostrarToast("Completa el nombre y la sede.", "error");

        return;

    }

    datos.configuracion.tournament = nombre;

    datos.configuracion.venue = sede;

    guardarDatos();

    aplicarConfiguracion();

    actualizarIconos();

    mostrarToast("Configuración guardada.");

});


/* =====================================================
   27. ACCIONES DINÁMICAS DE LAS TABLAS
===================================================== */

document.addEventListener("click", evento => {

    const tarjeta = evento.target.closest("[data-court]");

    if (tarjeta) {

        seleccionarCancha(tarjeta.dataset.court);

        return;

    }

    const boton = evento.target.closest("[data-action]");

    if (!boton) return;

    const accion = boton.dataset.action;

    const id = boton.dataset.id;

    switch (accion) {

        case "editar-arbitro":

            editarArbitro(id);

            return;

        case "eliminar-arbitro":

            eliminarArbitro(id);

            return;

        case "ver-partido": {

            const partido = obtenerPartido(id);

            if (!partido) return;

            fechaSeleccionada = partido.fecha;

            canchaSeleccionada = partido.cancha;

            partidoSeleccionado = partido.id;

            document.querySelectorAll(".date-button")
                .forEach(b => {

                    b.classList.toggle(
                        "active",
                        b.dataset.date === fechaSeleccionada
                    );

                });

            cambiarSeccion("dashboard");

            return;

        }

        case "eliminar-partido": {

            const partido = obtenerPartido(id);

            if (!partido || partido.estado !== "Programado") {

                mostrarToast(
                    "Solo puedes eliminar encuentros programados.",
                    "warning"
                );

                return;

            }

            if (!confirm("¿Eliminar el encuentro y sus asignaciones?")) {

                return;

            }

            datos.partidos = datos.partidos.filter(p => p.id !== id);

            datos.asignaciones = datos.asignaciones.filter(
                a => a.partido !== id
            );

            mostrarToast("Encuentro eliminado.");

            break;

        }

        case "confirmar-asignacion": {

            const asignacion = datos.asignaciones.find(
                a => a.id === id
            );

            if (!asignacion) return;

            asignacion.confirmacion = "Confirmado";

            mostrarToast("Asistencia confirmada.");

            break;

        }

        case "eliminar-asignacion": {

            const asignacion = datos.asignaciones.find(
                a => a.id === id
            );

            const partido = obtenerPartido(asignacion?.partido);

            if (!partido || partido.estado !== "Programado") {

                mostrarToast(
                    "No puedes eliminar esta asignación.",
                    "warning"
                );

                return;

            }

            if (!confirm("¿Eliminar esta asignación arbitral?")) {

                return;

            }

            datos.asignaciones = datos.asignaciones.filter(
                a => a.id !== id
            );

            mostrarToast("Asignación eliminada.");

            break;

        }

        case "resolver-incidencia": {

            const incidencia = datos.incidencias.find(
                i => i.id === id
            );

            if (!incidencia) return;

            incidencia.estado = "Resuelta";

            mostrarToast("Incidencia resuelta.");

            break;

        }

        default:

            return;

    }

    guardarDatos();

    renderizarTodo();

});


/* =====================================================
   28. PANEL DE NOTIFICACIONES
===================================================== */

$("notificationBtn").addEventListener("click", () => {

    renderNotificaciones();

    abrirModal("notificationsModal");

});


/* =====================================================
   29. ACTUALIZACIÓN GENERAL DEL SISTEMA
===================================================== */

function renderizarTodo() {

    actualizarEstadisticas();

    renderCanchas();

    renderEncuentro();

    renderArbitros();

    renderAgenda();

    renderProximosPartidos();

    renderAsignaciones();

    renderResultados();

    renderIncidencias();

    actualizarSelectores();

    renderGraficas();

    actualizarIconos();

}


/* =====================================================
   30. INICIALIZACIÓN
===================================================== */

function iniciarSistema() {

    aplicarConfiguracion();

    actualizarReloj();

    texto("systemStatus", "Modo local · Demostración");

    renderizarTodo();

    mostrarToast(
        "Centro de control arbitral iniciado.",
        "info"
    );

    console.log(
        "%c REFEREE CONTROL | MOTOLINÍA 2027 ",
        "background: #397df5; color: white; font-size: 18px; padding: 10px;"
    );

    console.log("Sistema inicializado correctamente.");

}

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        iniciarSistema
    );

} else {

    iniciarSistema();

}


/* =====================================================
   FIN DEL SCRIPT
   REFEREE CONTROL | MOTOLINÍA 2027
===================================================== */
