
/* =====================================================
   REFEREE CONTROL SYSTEM V1.2
   TORNEO MOTOLINÍA 2027
   UNIVERSIDAD MOTOLINÍA DEL PEDREGAL
===================================================== */

"use strict";


/* =====================================================
   1. CONFIGURACIÓN GENERAL
===================================================== */

const STORAGE_KEY = "motolinia_referee_2027_v2";

const JORNADAS = [
    "2027-03-10",
    "2027-03-11",
    "2027-03-12",
    "2027-03-13"
];

const $ = id => document.getElementById(id);

const $$ = selector =>
    [...document.querySelectorAll(selector)];

let fechaSeleccionada = JORNADAS[0];

let canchaSeleccionada = "C01";

let partidoSeleccionado = null;

let partidoEnEdicion = null;

let graficas = {};

let db;


/* =====================================================
   2. DATOS INICIALES
===================================================== */

function datosIniciales() {

    return {

        configuracion: {

            tournament: "Torneo Motolinía 2027",
            venue: "Deportivo Juventud",
            startDate: "2027-03-10",
            endDate: "2027-03-13"

        },

        canchas: [

            {
                id: "C01",
                nombre: "Cancha 01",
                disciplina: "Fútbol",
                ubicacion: "Zona deportiva"
            },

            {
                id: "C02",
                nombre: "Cancha 02",
                disciplina: "Básquetbol",
                ubicacion: "Zona deportiva"
            },

            {
                id: "C03",
                nombre: "Cancha 03",
                disciplina: "Voleibol",
                ubicacion: "Zona deportiva"
            },

            {
                id: "C04",
                nombre: "Cancha 04",
                disciplina: "Fútbol",
                ubicacion: "Zona deportiva"
            }

        ],

        arbitros: [

            {
                id: "A01",
                nombre: "Árbitro de prueba 01",
                disciplina: "Fútbol",
                telefono: "",
                correo: "",
                estado: "Disponible",
                disponibilidad: [...JORNADAS]
            },

            {
                id: "A02",
                nombre: "Árbitro de prueba 02",
                disciplina: "Básquetbol",
                telefono: "",
                correo: "",
                estado: "Disponible",
                disponibilidad: [...JORNADAS]
            },

            {
                id: "A03",
                nombre: "Árbitro de prueba 03",
                disciplina: "Voleibol",
                telefono: "",
                correo: "",
                estado: "Disponible",
                disponibilidad: [...JORNADAS]
            },

            {
                id: "A04",
                nombre: "Árbitro de prueba 04",
                disciplina: "Fútbol",
                telefono: "",
                correo: "",
                estado: "Pendiente",
                disponibilidad: [...JORNADAS]
            }

        ],

        partidos: [

            crearPartido(
                "P001", "Fútbol", "Secundaria",
                "Motolinía A", "Equipo invitado A",
                "C01", JORNADAS[0], "09:00", "09:45"
            ),

            crearPartido(
                "P002", "Básquetbol", "Primaria",
                "Motolinía B", "Equipo invitado B",
                "C02", JORNADAS[0], "09:30", "10:15"
            ),

            crearPartido(
                "P003", "Voleibol", "Preparatoria",
                "Equipo A", "Equipo B",
                "C03", JORNADAS[0], "10:00", "10:45"
            ),

            crearPartido(
                "P004", "Fútbol", "Primaria",
                "Equipo A", "Equipo B",
                "C04", JORNADAS[1], "09:00", "09:45"
            ),

            crearPartido(
                "P005", "Básquetbol", "Secundaria",
                "Equipo A", "Equipo B",
                "C02", JORNADAS[2], "10:00", "10:45"
            ),

            crearPartido(
                "P006", "Voleibol", "Preparatoria",
                "Equipo A", "Equipo B",
                "C03", JORNADAS[3], "11:00", "11:45"
            )

        ],

        asignaciones: [

            {
                id: "AS001",
                partido: "P001",
                arbitro: "A01",
                funcion: "Árbitro principal",
                estado: "Confirmado",
                observaciones: ""
            },

            {
                id: "AS002",
                partido: "P002",
                arbitro: "A02",
                funcion: "Árbitro principal",
                estado: "Confirmado",
                observaciones: ""
            }

        ],

        incidencias: []

    };

}


function crearPartido(
    id,
    disciplina,
    categoria,
    local,
    visitante,
    cancha,
    fecha,
    inicio,
    fin
) {

    return {

        id,
        disciplina,
        categoria,
        local,
        visitante,
        cancha,
        fecha,
        inicio,
        fin,

        estado: "Programado",

        scoreLocal: 0,
        scoreVisitante: 0,

        segundos: 0,
        timerRunning: false,
        timerStartedAt: null,

        observaciones: ""

    };

}


/* =====================================================
   3. ALMACENAMIENTO LOCAL
===================================================== */

function cargarDatos() {

    try {

        const guardado = localStorage.getItem(STORAGE_KEY);

        if (!guardado) {

            return datosIniciales();

        }

        const datos = JSON.parse(guardado);

        const base = datosIniciales();

        const resultado = {

            ...base,
            ...datos

        };

        for (const clave of [
            "canchas",
            "arbitros",
            "partidos",
            "asignaciones",
            "incidencias"
        ]) {

            if (!Array.isArray(resultado[clave])) {

                resultado[clave] = base[clave];

            }

        }

        resultado.partidos.forEach(p => {

            p.scoreLocal = numeroSeguro(
                p.scoreLocal ?? p.marcadorLocal ?? 0
            );

            p.scoreVisitante = numeroSeguro(
                p.scoreVisitante ?? p.marcadorVisitante ?? 0
            );

            p.segundos = numeroSeguro(
                p.segundos ?? p.tiempo ?? 0
            );

            p.timerRunning = Boolean(
                p.timerRunning && p.timerStartedAt
            );

            p.timerStartedAt = p.timerStartedAt || null;

        });

        return resultado;

    } catch (error) {

        console.error("Error al cargar datos:", error);

        return datosIniciales();

    }

}


function guardarDatos() {

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(db)
        );

        return true;

    } catch (error) {

        console.error(error);

        notificar(
            "No fue posible guardar los datos en el navegador.",
            "error"
        );

        return false;

    }

}


/* =====================================================
   4. FUNCIONES AUXILIARES
===================================================== */

function texto(id, valor) {

    const elemento = $(id);

    if (elemento) {

        elemento.textContent = valor;

    }

}


function evento(id, tipo, funcion) {

    const elemento = $(id);

    if (elemento) {

        elemento.addEventListener(tipo, funcion);

    }

}


function numeroSeguro(valor) {

    const numero = Number(valor);

    return Number.isFinite(numero)
        ? Math.max(0, Math.floor(numero))
        : 0;

}


function escapar(valor) {

    return String(valor ?? "").replace(
        /[&<>"']/g,
        caracter => ({

            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"

        })[caracter]
    );

}


function nuevoId(prefijo) {

    return prefijo + (
        globalThis.crypto?.randomUUID?.()
        || Date.now().toString(36)
            + Math.random().toString(36).slice(2)
    );

}


function normalizar(valor) {

    return String(valor || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();

}


function formatearFecha(fecha) {

    if (!fecha) return "—";

    const valor = new Date(fecha + "T12:00:00");

    if (Number.isNaN(valor.getTime())) return fecha;

    return valor.toLocaleDateString("es-MX", {

        day: "numeric",
        month: "long",
        year: "numeric"

    });

}


function iconos() {

    if (window.lucide) {

        lucide.createIcons();

    }

}


function abrirModal(id) {

    const modal = $(id);

    if (modal && !modal.open) {

        modal.showModal();

    }

}


function cerrarModal(id) {

    const modal = $(id);

    if (modal?.open) {

        modal.close();

    }

}


function notificar(mensaje, tipo = "success") {

    const contenedor = $("toastContainer");

    if (!contenedor) return;

    const toast = document.createElement("div");

    toast.className = `toast ${tipo}`;

    const icono = tipo === "error"
        ? "circle-x"
        : tipo === "warning"
            ? "triangle-alert"
            : "circle-check";

    toast.innerHTML = `
        <i data-lucide="${icono}"></i>
        <span>${escapar(mensaje)}</span>
    `;

    contenedor.appendChild(toast);

    iconos();

    setTimeout(() => toast.remove(), 3500);

}


function avisoGuardado(mensaje) {

    if (guardarDatos()) {

        notificar(mensaje);

    }

}


function filaVacia(columnas, mensaje) {

    return `
        <tr>
            <td colspan="${columnas}" class="empty-state">
                ${escapar(mensaje)}
            </td>
        </tr>
    `;

}


function obtenerPartido() {

    return db.partidos.find(
        p => p.id === partidoSeleccionado
    ) || null;

}


function obtenerCancha(id) {

    return db.canchas.find(c => c.id === id);

}


function obtenerArbitro(id) {

    return db.arbitros.find(a => a.id === id);

}


function esFinalizado(p) {

    return normalizar(p.estado) === "finalizado";

}


function estaEnJuego(p) {

    return ["en juego", "en curso", "activo"]
        .includes(normalizar(p.estado));

}


function arbitroPrincipal(partidoId) {

    const asignacion = db.asignaciones.find(a =>

        a.partido === partidoId &&

        normalizar(a.funcion) === "arbitro principal" &&

        normalizar(a.estado) === "confirmado"

    );

    return asignacion
        ? obtenerArbitro(asignacion.arbitro)
        : null;

}


/* =====================================================
   5. RELOJ DE CIUDAD DE MÉXICO
===================================================== */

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


/* =====================================================
   6. NAVEGACIÓN
===================================================== */

function mostrarSeccion(id) {

    $$(".page-section").forEach(seccion => {

        const activa = seccion.id === id;

        seccion.hidden = !activa;

        seccion.classList.toggle("active", activa);

    });

    $$(".nav-link[data-section]").forEach(boton => {

        boton.classList.toggle(
            "active",
            boton.dataset.section === id
        );

    });

    $("sidebar")?.classList.remove("open");

    window.scrollTo({

        top: 0,
        behavior: "instant"

    });

    if (id === "reportes" || id === "dashboard") {

        requestAnimationFrame(actualizarGraficas);

    }

}


function iniciarNavegacion() {

    $$(".nav-link[data-section]").forEach(boton => {

        boton.addEventListener("click", () => {

            mostrarSeccion(boton.dataset.section);

        });

    });

    $$("[data-go]").forEach(boton => {

        boton.addEventListener("click", () => {

            mostrarSeccion(boton.dataset.go);

        });

    });

    evento("menuToggle", "click", () => {

        $("sidebar")?.classList.toggle("open");

    });

    $$("[data-close]").forEach(boton => {

        boton.addEventListener("click", () => {

            cerrarModal(boton.dataset.close);

        });

    });

}


/* =====================================================
   7. SELECTOR DE JORNADAS
===================================================== */

function iniciarJornadas() {

    $$(".date-button").forEach(boton => {

        boton.addEventListener("click", () => {

            fechaSeleccionada = boton.dataset.date;

            $$(".date-button").forEach(b => {

                const activo = b === boton;

                b.classList.toggle("active", activo);

                b.setAttribute("aria-pressed", activo);

            });

            cerrarEditorEquipos();

            partidoSeleccionado = null;

            actualizarTodo();

        });

    });

}


/* =====================================================
   8. ESTADO DE LOS ENCUENTROS
===================================================== */

function estadoPartido(partido) {

    if (!partido) {

        return {

            texto: "Disponible",
            color: "gray"

        };

    }

    if (esFinalizado(partido)) {

        return {

            texto: "Finalizado",
            color: "blue"

        };

    }

    if (estaEnJuego(partido)) {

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


function insignia(estado, color) {

    return `
        <span class="court-status ${color}">
            <i class="status-dot ${color}"></i>
            ${escapar(estado)}
        </span>
    `;

}


function partidosDeCancha(id) {

    return db.partidos.filter(p =>

        p.cancha === id &&

        p.fecha === fechaSeleccionada

    ).sort((a, b) =>

        String(a.inicio).localeCompare(String(b.inicio))

    );

}


function partidoDeCancha(id) {

    const partidos = partidosDeCancha(id);

    return partidos.find(estaEnJuego)

        || partidos.find(p => !esFinalizado(p))

        || partidos[partidos.length - 1]

        || null;

}


/* =====================================================
   9. DISEÑO GRÁFICO DE LAS CANCHAS
===================================================== */

function dibujoCancha(disciplina) {

    const deporte = normalizar(disciplina);

    if (deporte === "basquetbol") {

        return `
        <svg viewBox="0 0 300 150"
             xmlns="http://www.w3.org/2000/svg">

            <rect width="300" height="150" fill="#ae7845"/>

            ${Array.from({length: 15}, (_, i) => `
                <rect x="${i * 20}" y="0"
                      width="20" height="150"
                      fill="${i % 2 ? "#ffffff" : "#000000"}"
                      opacity=".035"/>
            `).join("")}

            <g fill="none" stroke="#fff1d7" stroke-width="1.8">

                <rect x="12" y="12" width="276" height="126"/>

                <line x1="150" y1="12" x2="150" y2="138"/>

                <circle cx="150" cy="75" r="22"/>

                <rect x="12" y="48" width="53" height="54"/>

                <rect x="235" y="48" width="53" height="54"/>

                <circle cx="65" cy="75" r="27"/>

                <circle cx="235" cy="75" r="27"/>

                <path d="M12 20 Q160 75 12 130"/>

                <path d="M288 20 Q140 75 288 130"/>

                <circle cx="24" cy="75" r="7"/>

                <circle cx="276" cy="75" r="7"/>

            </g>

        </svg>`;

    }

    if (deporte === "voleibol") {

        return `
        <svg viewBox="0 0 300 150"
             xmlns="http://www.w3.org/2000/svg">

            <rect width="300" height="150" fill="#287c91"/>

            <rect x="22" y="17" width="256" height="116"
                  rx="2" fill="#c88443"/>

            <g stroke="#ffffff" stroke-width="2" fill="none">

                <rect x="22" y="17" width="256" height="116"/>

                <line x1="150" y1="7" x2="150" y2="143"/>

                <line x1="108" y1="17" x2="108" y2="133"/>

                <line x1="192" y1="17" x2="192" y2="133"/>

            </g>

            <line x1="146" y1="7" x2="146" y2="143"
                  stroke="#d9e7ef" stroke-dasharray="4 3"/>

        </svg>`;

    }

    return `
    <svg viewBox="0 0 300 150"
         xmlns="http://www.w3.org/2000/svg">

        <rect width="300" height="150" fill="#17613f"/>

        ${Array.from({length: 10}, (_, i) => `
            <rect x="${i * 30}" y="0"
                  width="30" height="150"
                  fill="${i % 2 ? "#ffffff" : "#000000"}"
                  opacity=".055"/>
        `).join("")}

        <g fill="none" stroke="#e4f6e8" stroke-width="1.6">

            <rect x="12" y="12" width="276" height="126"/>

            <line x1="150" y1="12" x2="150" y2="138"/>

            <circle cx="150" cy="75" r="23"/>

            <rect x="12" y="34" width="47" height="82"/>

            <rect x="241" y="34" width="47" height="82"/>

            <rect x="12" y="55" width="20" height="40"/>

            <rect x="268" y="55" width="20" height="40"/>

            <rect x="5" y="61" width="7" height="28"/>

            <rect x="288" y="61" width="7" height="28"/>

        </g>

        <circle cx="150" cy="75" r="2" fill="white"/>

    </svg>`;

}


/* =====================================================
   10. MAPA OPERATIVO
===================================================== */

function tarjetaCancha(cancha) {

    const partido = partidoDeCancha(cancha.id);

    const estado = estadoPartido(partido);

    const arbitro = partido
        ? arbitroPrincipal(partido.id)
        : null;

    const seleccionada =
        cancha.id === canchaSeleccionada;

    return `

        <article class="court-card
            ${seleccionada ? "selected" : ""}"

            data-court="${escapar(cancha.id)}"
            role="button"
            tabindex="0">

            <div class="court-header">

                <div>

                    <h4>${escapar(cancha.nombre)}</h4>

                    <p>${escapar(cancha.disciplina)}</p>

                </div>

                ${insignia(estado.texto, estado.color)}

            </div>

            <div class="court-graphic">

                ${dibujoCancha(cancha.disciplina)}

            </div>

            <div class="court-details">

                <div>

                    <i data-lucide="user-round"></i>

                    ${escapar(
                        arbitro?.nombre || "Sin árbitro asignado"
                    )}

                </div>

                <div>

                    <i data-lucide="clock"></i>

                    ${partido
                        ? escapar(partido.inicio + " - " + partido.fin)
                        : "Sin encuentro programado"}

                </div>

                <div>

                    <i data-lucide="calendar-days"></i>

                    ${partidosDeCancha(cancha.id).length}
                    encuentro(s) en la jornada

                </div>

            </div>

            <div class="court-footer">

                <span>Consultar actividad</span>

                <i data-lucide="chevron-right"></i>

            </div>

        </article>

    `;

}


function renderizarCanchas() {

    const html = db.canchas.map(tarjetaCancha).join("");

    if ($("courtsGrid")) {

        $("courtsGrid").innerHTML = html;

    }

    if ($("allCourtsGrid")) {

        $("allCourtsGrid").innerHTML = html;

    }

    $$("[data-court]").forEach(tarjeta => {

        const seleccionar = () => {

            canchaSeleccionada = tarjeta.dataset.court;

            partidoSeleccionado = null;

            cerrarEditorEquipos();

            mostrarSeccion("dashboard");

            renderizarCanchas();

            renderizarMarcador();

            iconos();

        };

        tarjeta.addEventListener("click", seleccionar);

        tarjeta.addEventListener("keydown", e => {

            if (e.key === "Enter" || e.key === " ") {

                e.preventDefault();

                seleccionar();

            }

        });

    });

}


/* =====================================================
   11. MARCADOR DEPORTIVO
===================================================== */

function renderizarMarcador() {

    const cancha = obtenerCancha(canchaSeleccionada);

    let partido = obtenerPartido();

    if (

        !partido ||

        partido.cancha !== canchaSeleccionada ||

        partido.fecha !== fechaSeleccionada

    ) {

        partido = partidoDeCancha(canchaSeleccionada);

        partidoSeleccionado = partido?.id || null;

    }

    const estado = estadoPartido(partido);

    texto("selectedCourt", cancha?.nombre || "Sin cancha");

    const estadoElemento = $("selectedStatus");

    if (estadoElemento) {

        estadoElemento.className =
            `court-status ${estado.color}`;

        estadoElemento.innerHTML = `
            <i class="status-dot ${estado.color}"></i>
            ${escapar(estado.texto)}
        `;

    }

    texto("teamLocal", partido?.local || "Sin equipo");

    texto("teamVisitante", partido?.visitante || "Sin equipo");

    texto("scoreLocal", partido?.scoreLocal ?? 0);

    texto("scoreVisitante", partido?.scoreVisitante ?? 0);

    texto(

        "selectedReferee",

        partido
            ? arbitroPrincipal(partido.id)?.nombre
                || "Sin árbitro asignado"
            : "—"

    );

    texto("selectedCategory", partido?.categoria || "—");

    texto(

        "selectedSchedule",

        partido
            ? `${partido.inicio} - ${partido.fin}`
            : "—"

    );

    texto(

        "selectedDate",

        formatearFecha(partido?.fecha || fechaSeleccionada)

    );

    const activo = Boolean(partido && estaEnJuego(partido));

    const finalizado = Boolean(partido && esFinalizado(partido));

    const estados = {

        editTeamsBtn: !partido,

        assignRefereeBtn: !partido || finalizado,

        startMatchBtn: !partido || activo || finalizado,

        finishMatchBtn: !activo,

        pauseTimerBtn: !activo || !partido?.timerRunning,

        resumeTimerBtn: !activo || partido?.timerRunning,

        resetTimerBtn: !activo,

        reportIncidentBtn: !cancha

    };

    Object.entries(estados).forEach(([id, disabled]) => {

        if ($(id)) $(id).disabled = disabled;

    });

    $$("[data-score][data-delta]").forEach(boton => {

        boton.disabled = !activo;

    });

    actualizarCronometro();

}


/* =====================================================
   12. EDITAR NOMBRES DE LOS EQUIPOS — NUEVO V1.2
===================================================== */

function abrirEditorEquipos() {

    const partido = obtenerPartido();

    if (!partido) {

        notificar(
            "Primero selecciona un encuentro.",
            "warning"
        );

        return;

    }

    partidoEnEdicion = partido.id;

    const panel = $("editTeamsPanel");

    const local = $("editTeamLocal");

    const visitante = $("editTeamVisitante");

    if (!panel || !local || !visitante) return;

    local.value = partido.local;

    visitante.value = partido.visitante;

    ocultarAlertaEquipos();

    panel.hidden = false;

    local.focus();

    local.select();

}


function cerrarEditorEquipos() {

    if ($("editTeamsPanel")) {

        $("editTeamsPanel").hidden = true;

    }

    partidoEnEdicion = null;

    ocultarAlertaEquipos();

}


function alertaEquipos(mensaje) {

    const alerta = $("editTeamsAlert");

    if (alerta) {

        alerta.textContent = mensaje;

        alerta.hidden = false;

    }

}


function ocultarAlertaEquipos() {

    const alerta = $("editTeamsAlert");

    if (alerta) {

        alerta.hidden = true;

        alerta.textContent = "";

    }

}


function guardarNombresEquipos(event) {

    event.preventDefault();

    const partido = db.partidos.find(

        p => p.id === partidoEnEdicion

    );

    if (!partido) {

        cerrarEditorEquipos();

        return;

    }

    const local = $("editTeamLocal").value.trim();

    const visitante = $("editTeamVisitante").value.trim();

    if (!local || !visitante) {

        alertaEquipos(
            "Escribe el nombre de ambos equipos."
        );

        return;

    }

    if (normalizar(local) === normalizar(visitante)) {

        alertaEquipos(
            "Los equipos deben tener nombres diferentes."
        );

        return;

    }

    if (local.length > 80 || visitante.length > 80) {

        alertaEquipos(
            "Los nombres no deben superar los 80 caracteres."
        );

        return;

    }

    /*
       Solo modificamos los nombres.

       No modificamos las puntuaciones,
       el cronómetro ni las asignaciones.
    */

    partido.local = local;

    partido.visitante = visitante;

    avisoGuardado(
        "Nombres de los equipos actualizados."
    );

    cerrarEditorEquipos();

    actualizarTodo();

}


/* =====================================================
   13. PUNTUACIONES DEL MARCADOR
===================================================== */

function modificarPuntuacion(equipo, cantidad) {

    const partido = obtenerPartido();

    if (!partido || !estaEnJuego(partido)) {

        notificar(
            "Primero inicia el encuentro.",
            "warning"
        );

        return;

    }

    if (!["local", "visitante"].includes(equipo)) return;

    if (![1, -1].includes(cantidad)) return;

    const propiedad = equipo === "local"
        ? "scoreLocal"
        : "scoreVisitante";

    partido[propiedad] = Math.max(

        0,

        numeroSeguro(partido[propiedad]) + cantidad

    );

    guardarDatos();

    texto("scoreLocal", partido.scoreLocal);

    texto("scoreVisitante", partido.scoreVisitante);

    renderizarResultados();

}


/* =====================================================
   14. CRONÓMETRO DEPORTIVO
===================================================== */

function segundosTranscurridos(partido) {

    if (!partido) return 0;

    let segundos = numeroSeguro(partido.segundos);

    if (partido.timerRunning && partido.timerStartedAt) {

        segundos += Math.max(

            0,

            Math.floor(

                (Date.now() - Number(partido.timerStartedAt))

                / 1000

            )

        );

    }

    return segundos;

}


function formatoCronometro(segundos) {

    segundos = numeroSeguro(segundos);

    const minutos = Math.floor(segundos / 60);

    const restantes = segundos % 60;

    return `${String(minutos).padStart(2, "0")}:${
        String(restantes).padStart(2, "0")
    }`;

}


function actualizarCronometro() {

    const partido = obtenerPartido();

    const segundos = segundosTranscurridos(partido);

    texto("matchTimer", formatoCronometro(segundos));

    const timer = $("matchTimer");

    if (timer) {

        timer.classList.toggle(

            "running",

            Boolean(partido?.timerRunning)

        );

        timer.classList.toggle(

            "paused",

            Boolean(

                partido &&

                estaEnJuego(partido) &&

                !partido.timerRunning

            )

        );

    }

}


function iniciarCronometro(partido) {

    if (!partido || partido.timerRunning) return;

    partido.timerStartedAt = Date.now();

    partido.timerRunning = true;

}


function detenerCronometro(partido) {

    if (!partido) return;

    partido.segundos = segundosTranscurridos(partido);

    partido.timerRunning = false;

    partido.timerStartedAt = null;

}


function pausarCronometro() {

    const partido = obtenerPartido();

    if (!partido || !estaEnJuego(partido)) return;

    detenerCronometro(partido);

    guardarDatos();

    renderizarMarcador();

    notificar("Cronómetro pausado.");

}


function reanudarCronometro() {

    const partido = obtenerPartido();

    if (!partido || !estaEnJuego(partido)) return;

    iniciarCronometro(partido);

    guardarDatos();

    renderizarMarcador();

    notificar("Cronómetro reanudado.");

}


function reiniciarCronometro() {

    const partido = obtenerPartido();

    if (!partido || !estaEnJuego(partido)) return;

    if (!confirm("¿Reiniciar el cronómetro a 00:00?")) {

        return;

    }

    partido.segundos = 0;

    partido.timerRunning = false;

    partido.timerStartedAt = null;

    guardarDatos();

    renderizarMarcador();

    notificar("Cronómetro reiniciado y pausado.");

}


/* =====================================================
   15. INICIAR Y FINALIZAR ENCUENTROS
===================================================== */

function iniciarEncuentro() {

    const partido = obtenerPartido();

    if (!partido || esFinalizado(partido)) return;

    if (estaEnJuego(partido)) return;

    if (!arbitroPrincipal(partido.id)) {

        notificar(

            "Debes asignar un árbitro principal.",

            "warning"

        );

        return;

    }

    const canchaOcupada = db.partidos.some(p =>

        p.id !== partido.id &&

        p.cancha === partido.cancha &&

        estaEnJuego(p)

    );

    if (canchaOcupada) {

        notificar(

            "Ya existe un encuentro activo en esta cancha.",

            "warning"

        );

        return;

    }

    const arbitrosAsignados = db.asignaciones

        .filter(a =>

            a.partido === partido.id &&

            normalizar(a.estado) === "confirmado"

        )

        .map(a => a.arbitro);

    const arbitroOcupado = db.asignaciones.some(a =>

        arbitrosAsignados.includes(a.arbitro) &&

        a.partido !== partido.id &&

        normalizar(a.estado) === "confirmado" &&

        db.partidos.some(p =>

            p.id === a.partido && estaEnJuego(p)

        )

    );

    if (arbitroOcupado) {

        notificar(

            "Uno de los árbitros está en otro encuentro.",

            "warning"

        );

        return;

    }

    partido.estado = "En juego";

    iniciarCronometro(partido);

    avisoGuardado("Encuentro iniciado.");

    actualizarTodo();

}


function finalizarEncuentro() {

    const partido = obtenerPartido();

    if (!partido || !estaEnJuego(partido)) return;

    if (!confirm(

        `¿Finalizar el encuentro ${partido.local} vs ${partido.visitante}?`

    )) return;

    detenerCronometro(partido);

    partido.estado = "Finalizado";

    avisoGuardado("Encuentro finalizado correctamente.");

    actualizarTodo();

}


/* =====================================================
   16. PANTALLA COMPLETA DEL MARCADOR
===================================================== */

function marcadorAmpliado() {

    const panel = $("scoreboardPanel");

    return Boolean(

        panel && (

            document.fullscreenElement === panel ||

            panel.classList.contains("scoreboard-fullscreen")

        )

    );

}


function actualizarBotonPantalla() {

    const boton = $("expandScoreboardBtn");

    if (!boton) return;

    const ampliado = marcadorAmpliado();

    boton.innerHTML = `

        <i data-lucide="${
            ampliado ? "minimize" : "maximize"
        }"></i>

        <span id="expandScoreboardText">

            ${ampliado
                ? "Minimizar marcador"
                : "Pantalla completa"}

        </span>

    `;

    boton.setAttribute("aria-expanded", ampliado);

    iconos();

}



async function alternarMarcadorCompleto() {

    const panel = document.getElementById("scoreboardPanel");

    if (!panel) {
        alert("No se encontró el contenedor del marcador.");
        return;
    }

    const ampliado = panel.classList.contains(
        "scoreboard-fullscreen"
    );

    if (ampliado) {

        panel.classList.remove("scoreboard-fullscreen");

        document.body.style.overflow = "";

        if (document.fullscreenElement) {
            await document.exitFullscreen().catch(() => {});
        }

    } else {

        panel.classList.add("scoreboard-fullscreen");

        document.body.style.overflow = "hidden";

        try {

            if (panel.requestFullscreen) {
                await panel.requestFullscreen();
            }

        } catch (error) {

            console.log("Modo ampliado alternativo activado.");

        }

    }

    actualizarBotonPantalla();

}


    const panel = $("scoreboardPanel");

    if (!panel) return;

    if (marcadorAmpliado()) {

        if (document.fullscreenElement === panel) {

            await document.exitFullscreen().catch(() => {});

        }

        panel.classList.remove("scoreboard-fullscreen");

        document.body.style.overflow = "";

    } else {

        try {

            if (document.fullscreenElement) {

                await document.exitFullscreen();

            }

            if (panel.requestFullscreen) {

                await panel.requestFullscreen();

            } else {

                throw new Error("Fullscreen no disponible");

            }

        } catch {

            panel.classList.add("scoreboard-fullscreen");

            document.body.style.overflow = "hidden";

        }

    }

    actualizarBotonPantalla();

}


async function pantallaCompletaGeneral() {

    try {

        if (document.fullscreenElement) {

            await document.exitFullscreen();

        } else {

            await document.documentElement.requestFullscreen();

        }

    } catch {

        notificar(

            "El navegador no permite activar pantalla completa.",

            "warning"

        );

    }

}


function iniciarPantallaCompleta() {

    evento(

        "expandScoreboardBtn",

        "click",

        alternarMarcadorCompleto

    );

    evento(

        "fullscreenBtn",

        "click",

        pantallaCompletaGeneral

    );

    document.addEventListener(

        "fullscreenchange",

        actualizarBotonPantalla

    );

    document.addEventListener("keydown", e => {

        if (e.key === "Escape") {

            const panel = $("scoreboardPanel");

            if (panel?.classList.contains(
                "scoreboard-fullscreen"
            )) {

                panel.classList.remove(
                    "scoreboard-fullscreen"
                );

                document.body.style.overflow = "";

                actualizarBotonPantalla();

            }

        }

    });

}


/* =====================================================
   17. INDICADORES DEL PANEL GENERAL
===================================================== */

function estadoArbitro(arbitro) {

    const ocupado = db.asignaciones.some(a =>

        a.arbitro === arbitro.id &&

        normalizar(a.estado) === "confirmado" &&

        db.partidos.some(p =>

            p.id === a.partido &&

            estaEnJuego(p)

        )

    );

    if (ocupado) return "En cancha";

    if (

        normalizar(arbitro.estado) === "disponible" &&

        Array.isArray(arbitro.disponibilidad) &&

        !arbitro.disponibilidad.includes(fechaSeleccionada)

    ) {

        return "No disponible";

    }

    return arbitro.estado;

}


function actualizarIndicadores() {

    const activos = db.arbitros.filter(

        a => estadoArbitro(a) === "En cancha"

    ).length;

    const disponibles = db.arbitros.filter(

        a => estadoArbitro(a) === "Disponible"

    ).length;

    const pendientes = db.arbitros.filter(

        a => estadoArbitro(a) === "Pendiente"

    ).length;

    const sinArbitro = db.partidos.filter(p =>

        p.fecha === fechaSeleccionada &&

        !esFinalizado(p) &&

        !arbitroPrincipal(p.id)

    ).length;

    texto("totalArbitros", db.arbitros.length);

    texto("arbitrosActivos", activos);

    texto("arbitrosDisponibles", disponibles);

    texto("arbitrosPendientes", pendientes);

    texto("totalPartidos", db.partidos.length);

    texto("partidosPendientes", sinArbitro);

    texto("chartActive", activos);

    texto("chartAvailable", disponibles);

    texto("chartPending", pendientes);

    texto(

        "incidenciasCount",

        db.incidencias.filter(

            i => normalizar(i.estado) !== "resuelta"

        ).length

    );

}


/* =====================================================
   18. REGISTRO DE ÁRBITROS
===================================================== */

function registrarArbitro(e) {

    e.preventDefault();

    const datos = new FormData(e.target);

    const nombre = String(datos.get("nombre") || "").trim();

    if (!nombre) return;

    db.arbitros.push({

        id: nuevoId("A"),

        nombre,

        disciplina: datos.get("disciplina"),

        telefono: datos.get("telefono"),

        correo: datos.get("correo"),

        estado: datos.get("estado"),

        disponibilidad: datos.getAll("disponibilidad")

    });

    avisoGuardado("Árbitro registrado correctamente.");

    e.target.reset();

    cerrarModal("refereeModal");

    actualizarTodo();

}


function renderizarArbitros() {

    const tabla = $("refereesTable");

    if (!tabla) return;

    const busqueda = normalizar(

        $("searchReferee")?.value

    );

    const deporte = $("filterSport")?.value || "";

    const estado = $("filterStatus")?.value || "";

    const arbitros = db.arbitros.filter(a =>

        normalizar(a.nombre).includes(busqueda) &&

        (!deporte || a.disciplina === deporte) &&

        (!estado || estadoArbitro(a) === estado)

    );

    tabla.innerHTML = arbitros.map(a => {

        const situacion = estadoArbitro(a);

        const color = {

            "Disponible": "green",
            "En cancha": "blue",
            "Pendiente": "orange",
            "No disponible": "gray"

        }[situacion] || "gray";

        return `

        <tr>

            <td>${escapar(a.id.slice(0, 9))}</td>

            <td>${escapar(a.nombre)}</td>

            <td>${escapar(a.disciplina)}</td>

            <td>${escapar(a.telefono || "—")}</td>

            <td>${db.asignaciones.filter(
                x => x.arbitro === a.id
            ).length}</td>

            <td>${insignia(situacion, color)}</td>

            <td>

                <div class="table-actions">

                    <button type="button"

                        data-toggle-referee="${escapar(a.id)}"

                        title="Cambiar disponibilidad">

                        <i data-lucide="refresh-cw"></i>

                    </button>

                    <button type="button"

                        data-delete-referee="${escapar(a.id)}"

                        title="Eliminar árbitro">

                        <i data-lucide="trash-2"></i>

                    </button>

                </div>

            </td>

        </tr>`;

    }).join("") || filaVacia(7, "No hay árbitros registrados.");

    iconos();

}


/* =====================================================
   19. REGISTRO DE CANCHAS
===================================================== */

function registrarCancha(e) {

    e.preventDefault();

    const datos = new FormData(e.target);

    const nombre = String(datos.get("nombre") || "").trim();

    if (!nombre) return;

    if (db.canchas.some(

        c => normalizar(c.nombre) === normalizar(nombre)

    )) {

        notificar("Ya existe una cancha con ese nombre.", "warning");

        return;

    }

    db.canchas.push({

        id: nuevoId("C"),

        nombre,

        disciplina: datos.get("disciplina"),

        ubicacion: datos.get("ubicacion")

    });

    avisoGuardado("Cancha registrada correctamente.");

    e.target.reset();

    cerrarModal("courtModal");

    actualizarTodo();

}


/* =====================================================
   20. AGENDA DEPORTIVA
===================================================== */

function registrarPartido(e) {

    e.preventDefault();

    const datos = Object.fromEntries(

        new FormData(e.target)

    );

    datos.local = datos.local.trim();

    datos.visitante = datos.visitante.trim();

    if (

        !datos.local ||

        !datos.visitante ||

        normalizar(datos.local) === normalizar(datos.visitante)

    ) {

        notificar("Escribe dos equipos diferentes.", "warning");

        return;

    }

    if (!JORNADAS.includes(datos.fecha)) {

        notificar("Selecciona una jornada válida.", "warning");

        return;

    }

    if (datos.fin <= datos.inicio) {

        notificar("Verifica los horarios del encuentro.", "warning");

        return;

    }

    const cancha = obtenerCancha(datos.cancha);

    if (!cancha || cancha.disciplina !== datos.disciplina) {

        notificar("La cancha no corresponde a la disciplina.", "warning");

        return;

    }

    const conflicto = db.partidos.some(p =>

        p.cancha === datos.cancha &&

        p.fecha === datos.fecha &&

        datos.inicio < p.fin &&

        datos.fin > p.inicio

    );

    if (conflicto) {

        notificar("La cancha está ocupada en ese horario.", "warning");

        return;

    }

    db.partidos.push(

        crearPartido(

            nuevoId("P"),

            datos.disciplina,

            datos.categoria,

            datos.local,

            datos.visitante,

            datos.cancha,

            datos.fecha,

            datos.inicio,

            datos.fin

        )

    );

    avisoGuardado("Encuentro programado correctamente.");

    e.target.reset();

    cerrarModal("matchModal");

    actualizarTodo();

}


function renderizarAgenda() {

    const tabla = $("agendaTable");

    if (!tabla) return;

    const fecha = $("agendaDate")?.value || "";

    const deporte = $("agendaSport")?.value || "";

    const partidos = db.partidos.filter(p =>

        (!fecha || p.fecha === fecha) &&

        (!deporte || p.disciplina === deporte)

    ).sort((a, b) =>

        (a.fecha + a.inicio).localeCompare(b.fecha + b.inicio)

    );

    tabla.innerHTML = partidos.map(p => {

        const estado = estadoPartido(p);

        return `

        <tr>

            <td>${escapar(formatearFecha(p.fecha))}</td>

            <td>${escapar(p.inicio)}</td>

            <td>${escapar(p.fin)}</td>

            <td>${escapar(p.disciplina)}</td>

            <td>${escapar(p.categoria)}</td>

            <td>

                ${escapar(p.local)} vs ${escapar(p.visitante)}

            </td>

            <td>${escapar(obtenerCancha(p.cancha)?.nombre || "—")}</td>

            <td>${escapar(arbitroPrincipal(p.id)?.nombre || "—")}</td>

            <td>${insignia(estado.texto, estado.color)}</td>

            <td>

                <div class="table-actions">

                    <button type="button"

                        data-open-match="${escapar(p.id)}"

                        title="Abrir marcador">

                        <i data-lucide="monitor"></i>

                    </button>

                    <button type="button"

                        data-edit-match="${escapar(p.id)}"

                        title="Editar equipos">

                        <i data-lucide="pencil"></i>

                    </button>

                </div>

            </td>

        </tr>`;

    }).join("") || filaVacia(10, "No hay encuentros programados.");

    iconos();

}


function abrirEncuentro(id, editar = false) {

    const partido = db.partidos.find(p => p.id === id);

    if (!partido) return;

    cerrarEditorEquipos();

    fechaSeleccionada = partido.fecha;

    canchaSeleccionada = partido.cancha;

    partidoSeleccionado = partido.id;

    $$(".date-button").forEach(boton => {

        const activo = boton.dataset.date === partido.fecha;

        boton.classList.toggle("active", activo);

        boton.setAttribute("aria-pressed", activo);

    });

    mostrarSeccion("dashboard");

    actualizarTodo();

    $("scoreboardPanel")?.scrollIntoView({

        behavior: "smooth",

        block: "center"

    });

    if (editar) abrirEditorEquipos();

}


/* =====================================================
   21. PRÓXIMOS ENCUENTROS
===================================================== */

function renderizarProximos() {

    const tabla = $("upcomingMatches");

    if (!tabla) return;

    const partidos = db.partidos.filter(p =>

        p.fecha === fechaSeleccionada &&

        !esFinalizado(p)

    ).sort((a, b) => a.inicio.localeCompare(b.inicio));

    tabla.innerHTML = partidos.map(p => {

        const estado = estadoPartido(p);

        return `

        <tr>

            <td>${escapar(p.inicio)}</td>

            <td>${escapar(p.disciplina)}</td>

            <td>

                <button class="secondary-button"

                    data-open-match="${escapar(p.id)}">

                    ${escapar(p.local)} vs ${escapar(p.visitante)}

                </button>

            </td>

            <td>${escapar(obtenerCancha(p.cancha)?.nombre || "—")}</td>

            <td>${escapar(arbitroPrincipal(p.id)?.nombre || "—")}</td>

            <td>${insignia(estado.texto, estado.color)}</td>

        </tr>`;

    }).join("") || filaVacia(6, "No hay encuentros pendientes.");

}


/* =====================================================
   22. ASIGNACIONES ARBITRALES
===================================================== */

function alertaAsignacion(mensaje) {

    const alerta = $("assignmentAlert");

    if (alerta) {

        alerta.textContent = mensaje;

        alerta.hidden = false;

    }

}


function abrirAsignacion(partidoId = "") {

    actualizarSelectores();

    if ($("assignmentAlert")) {

        $("assignmentAlert").hidden = true;

    }

    if ($("assignmentMatch")) {

        $("assignmentMatch").value = partidoId;

    }

    actualizarArbitrosAsignacion();

    abrirModal("assignmentModal");

}


function registrarAsignacion(e) {

    e.preventDefault();

    const datos = Object.fromEntries(

        new FormData(e.target)

    );

    const partido = db.partidos.find(

        p => p.id === datos.partido

    );

    const arbitro = obtenerArbitro(datos.arbitro);

    if (!partido || !arbitro || esFinalizado(partido)) {

        alertaAsignacion("Selecciona un encuentro y árbitro válidos.");

        return;

    }

    if (

        arbitro.disciplina !== partido.disciplina ||

        normalizar(arbitro.estado) !== "disponible" ||

        !arbitro.disponibilidad?.includes(partido.fecha)

    ) {

        alertaAsignacion(

            "El árbitro no está disponible para esta disciplina o jornada."

        );

        return;

    }

    if (db.asignaciones.some(a =>

        a.partido === partido.id &&

        a.arbitro === arbitro.id

    )) {

        alertaAsignacion("Este árbitro ya está asignado al encuentro.");

        return;

    }

    const conflicto = db.asignaciones.some(a => {

        if (a.arbitro !== arbitro.id) return false;

        if (normalizar(a.estado) !== "confirmado") return false;

        const otro = db.partidos.find(p => p.id === a.partido);

        return otro &&

            !esFinalizado(otro) &&

            otro.fecha === partido.fecha &&

            partido.inicio < otro.fin &&

            partido.fin > otro.inicio;

    });

    if (conflicto) {

        alertaAsignacion("El árbitro tiene otro encuentro en ese horario.");

        return;

    }

    if (

        normalizar(datos.funcion) === "arbitro principal" &&

        arbitroPrincipal(partido.id)

    ) {

        alertaAsignacion("El encuentro ya tiene un árbitro principal.");

        return;

    }

    db.asignaciones.push({

        id: nuevoId("AS"),

        ...datos,

        estado: "Confirmado"

    });

    avisoGuardado("Asignación arbitral confirmada.");

    e.target.reset();

    cerrarModal("assignmentModal");

    actualizarTodo();

}


function renderizarAsignaciones() {

    const tabla = $("assignmentsTable");

    if (!tabla) return;

    tabla.innerHTML = db.asignaciones.map(a => {

        const partido = db.partidos.find(p => p.id === a.partido);

        const arbitro = obtenerArbitro(a.arbitro);

        return `

        <tr>

            <td>${escapar(arbitro?.nombre || "—")}</td>

            <td>${escapar(partido?.disciplina || "—")}</td>

            <td>${escapar(obtenerCancha(partido?.cancha)?.nombre || "—")}</td>

            <td>${escapar(formatearFecha(partido?.fecha))}</td>

            <td>${escapar(partido
                ? partido.inicio + " - " + partido.fin
                : "—")}</td>

            <td>${insignia(a.estado, "green")}</td>

            <td>

                <div class="table-actions">

                    <button type="button"

                        data-delete-assignment="${escapar(a.id)}"

                        title="Eliminar asignación">

                        <i data-lucide="trash-2"></i>

                    </button>

                </div>

            </td>

        </tr>`;

    }).join("") || filaVacia(7, "No hay asignaciones registradas.");

    iconos();

}


/* =====================================================
   23. RESULTADOS DEPORTIVOS
===================================================== */

function registrarResultado(e) {

    e.preventDefault();

    const datos = Object.fromEntries(

        new FormData(e.target)

    );

    const partido = db.partidos.find(

        p => p.id === datos.partido

    );

    if (!partido) return;

    if (!estaEnJuego(partido) && !esFinalizado(partido)) {

        notificar("El encuentro todavía no ha iniciado.", "warning");

        return;

    }

    partido.scoreLocal = numeroSeguro(datos.local);

    partido.scoreVisitante = numeroSeguro(datos.visitante);

    partido.observaciones = datos.observaciones;

    avisoGuardado("Resultado guardado correctamente.");

    cerrarModal("resultModal");

    actualizarTodo();

}


function renderizarResultados() {

    const tabla = $("resultsTable");

    if (!tabla) return;

    const partidos = db.partidos.filter(p =>

        estaEnJuego(p) || esFinalizado(p)

    );

    tabla.innerHTML = partidos.map(p => {

        const estado = estadoPartido(p);

        return `

        <tr>

            <td>${escapar(formatearFecha(p.fecha))}</td>

            <td>${escapar(p.disciplina)}</td>

            <td>${escapar(p.local)}</td>

            <td>

                <strong>

                    ${p.scoreLocal} : ${p.scoreVisitante}

                </strong>

            </td>

            <td>${escapar(p.visitante)}</td>

            <td>${escapar(arbitroPrincipal(p.id)?.nombre || "—")}</td>

            <td>${insignia(estado.texto, estado.color)}</td>

        </tr>`;

    }).join("") || filaVacia(7, "Todavía no hay resultados.");

}


/* =====================================================
   24. INCIDENCIAS
===================================================== */

function registrarIncidencia(e) {

    e.preventDefault();

    const datos = Object.fromEntries(

        new FormData(e.target)

    );

    if (!datos.descripcion.trim()) return;

    db.incidencias.push({

        id: nuevoId("I"),

        ...datos,

        fecha: fechaSeleccionada,

        estado: "Pendiente",

        registro: new Date().toISOString()

    });

    avisoGuardado("Incidencia registrada correctamente.");

    e.target.reset();

    cerrarModal("incidentModal");

    actualizarTodo();

}


function renderizarIncidencias() {

    const tabla = $("incidentsTable");

    if (!tabla) return;

    tabla.innerHTML = db.incidencias.map(i => `

        <tr>

            <td>${escapar(i.id.slice(0, 9))}</td>

            <td>${escapar(formatearFecha(i.fecha))}</td>

            <td>${escapar(obtenerCancha(i.cancha)?.nombre || "—")}</td>

            <td>${escapar(i.tipo)}</td>

            <td>${escapar(i.descripcion)}</td>

            <td>${insignia(

                i.prioridad,

                ["Alta", "Urgente"].includes(i.prioridad)

                    ? "red" : "orange"

            )}</td>

            <td>${insignia(

                i.estado,

                i.estado === "Resuelta" ? "green" : "orange"

            )}</td>

            <td>

                ${i.estado !== "Resuelta" ? `

                    <button class="secondary-button"

                        data-resolve-incident="${escapar(i.id)}">

                        Resolver

                    </button>

                ` : "—"}

            </td>

        </tr>

    `).join("") || filaVacia(8, "No hay incidencias registradas.");

}


/* =====================================================
   25. SELECTORES DINÁMICOS
===================================================== */

function llenarSelect(id, elementos, etiqueta) {

    const select = $(id);

    if (!select) return;

    const anterior = select.value;

    select.replaceChildren(

        new Option(etiqueta, "")

    );

    elementos.forEach(elemento => {

        select.add(

            new Option(elemento.nombre, elemento.id)

        );

    });

    if (elementos.some(e => e.id === anterior)) {

        select.value = anterior;

    }

}


function actualizarCanchasFormulario() {

    const disciplina = $("matchForm")?.elements.disciplina?.value;

    llenarSelect(

        "matchCourt",

        db.canchas.filter(c =>

            !disciplina || c.disciplina === disciplina

        ),

        "Seleccionar cancha"

    );

}


function actualizarArbitrosAsignacion() {

    const partido = db.partidos.find(

        p => p.id === $("assignmentMatch")?.value

    );

    llenarSelect(

        "assignmentReferee",

        db.arbitros.filter(a =>

            normalizar(a.estado) === "disponible" &&

            (!partido || (

                a.disciplina === partido.disciplina &&

                a.disponibilidad?.includes(partido.fecha)

            ))

        ),

        "Seleccionar árbitro"

    );

}


function actualizarSelectores() {

    actualizarCanchasFormulario();

    llenarSelect(

        "incidentCourt",

        db.canchas,

        "Seleccionar cancha"

    );

    const etiquetaPartido = p => ({

        id: p.id,

        nombre: `${p.local} vs ${p.visitante} | ${p.fecha} ${p.inicio}`

    });

    llenarSelect(

        "assignmentMatch",

        db.partidos.filter(p => !esFinalizado(p))

            .map(etiquetaPartido),

        "Seleccionar encuentro"

    );

    llenarSelect(

        "resultMatch",

        db.partidos.filter(p =>

            estaEnJuego(p) || esFinalizado(p)

        ).map(etiquetaPartido),

        "Seleccionar encuentro"

    );

    actualizarArbitrosAsignacion();

}


/* =====================================================
   26. GRÁFICAS
===================================================== */

function crearGrafica(id, tipo, etiquetas, valores, colores) {

    const canvas = $(id);

    if (!canvas || !window.Chart) return;

    if (!canvas.getClientRects().length) return;

    if (graficas[id]) {

        graficas[id].destroy();

    }

    graficas[id] = new Chart(canvas, {

        type: tipo,

        data: {

            labels: etiquetas,

            datasets: [{

                label: "Total",

                data: valores,

                backgroundColor: colores,

                borderWidth: 0,

                borderRadius: tipo === "bar" ? 6 : 0

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            animation: false,

            cutout: tipo === "doughnut" ? "72%" : undefined,

            plugins: {

                legend: {

                    display: tipo !== "bar",

                    position: "bottom",

                    labels: {

                        color: "#b5c4d8",

                        boxWidth: 10,

                        padding: 15,

                        font: {

                            size: 10

                        }

                    }

                }

            },

            scales: tipo === "bar" ? {

                x: {

                    ticks: {

                        color: "#8294ad"

                    },

                    grid: {

                        display: false

                    }

                },

                y: {

                    beginAtZero: true,

                    ticks: {

                        color: "#8294ad",

                        precision: 0

                    },

                    grid: {

                        color: "rgba(130,148,173,.12)"

                    }

                }

            } : {}

        }

    });

}


function actualizarGraficas() {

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

            db.arbitros.filter(a =>

                estadoArbitro(a) === estado

            ).length

        ),

        ["#36d399", "#397df5", "#fbbf24", "#94a3b8"]

    );

    crearGrafica(

        "matchesChart",

        "bar",

        ["10 MAR", "11 MAR", "12 MAR", "13 MAR"],

        JORNADAS.map(fecha =>

            db.partidos.filter(p => p.fecha === fecha).length

        ),

        ["#397df5", "#60a5fa", "#a78bfa", "#22d3ee"]

    );

    const deportes = ["Fútbol", "Básquetbol", "Voleibol"];

    crearGrafica(

        "sportsChart",

        "doughnut",

        deportes,

        deportes.map(d =>

            db.partidos.filter(p => p.disciplina === d).length

        ),

        ["#36d399", "#fbbf24", "#397df5"]

    );

    crearGrafica(

        "workloadChart",

        "bar",

        db.arbitros.map(a => a.nombre),

        db.arbitros.map(a =>

            db.asignaciones.filter(

                x => x.arbitro === a.id

            ).length

        ),

        "#397df5"

    );

    crearGrafica(

        "incidentsChart",

        "bar",

        ["10 MAR", "11 MAR", "12 MAR", "13 MAR"],

        JORNADAS.map(fecha =>

            db.incidencias.filter(i => i.fecha === fecha).length

        ),

        "#f87171"

    );

}


/* =====================================================
   27. NOTIFICACIONES
===================================================== */

function mostrarNotificaciones() {

    const lista = $("notificationsList");

    if (!lista) return;

    const pendientes = db.incidencias.filter(

        i => i.estado !== "Resuelta"

    );

    lista.innerHTML = pendientes.map(i => `

        <div class="notification-item">

            <h4>${escapar(i.tipo)}</h4>

            <p>${escapar(i.descripcion)}</p>

            <p>

                ${escapar(obtenerCancha(i.cancha)?.nombre || "—")}

                · ${escapar(i.prioridad)}

            </p>

        </div>

    `).join("") || "<p>No hay notificaciones pendientes.</p>";

    abrirModal("notificationsModal");

}


/* =====================================================
   28. EXPORTAR REPORTES CSV
===================================================== */

function celdaCSV(valor) {

    let texto = String(valor ?? "");

    if (/^[\s]*[=+\-@\t\r]/.test(texto)) {

        texto = "'" + texto;

    }

    return '"' + texto.replace(/"/g, '""') + '"';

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

            "Puntuación local",

            "Puntuación visitante",

            "Tiempo de juego",

            "Árbitro",

            "Estado"

        ],

        ...db.partidos.map(p => [

            p.fecha,

            p.disciplina,

            p.categoria,

            obtenerCancha(p.cancha)?.nombre || "",

            p.local,

            p.visitante,

            p.scoreLocal,

            p.scoreVisitante,

            formatoCronometro(segundosTranscurridos(p)),

            arbitroPrincipal(p.id)?.nombre || "",

            p.estado

        ])

    ];

    const csv = "\uFEFF" + filas.map(fila =>

        fila.map(celdaCSV).join(",")

    ).join("\r\n");

    const blob = new Blob([csv], {

        type: "text/csv;charset=utf-8;"

    });

    const url = URL.createObjectURL(blob);

    const enlace = document.createElement("a");

    enlace.href = url;

    enlace.download = "Reporte_Torneo_Motolinia_2027.csv";

    document.body.appendChild(enlace);

    enlace.click();

    enlace.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

    notificar("Reporte exportado correctamente.");

}


/* =====================================================
   29. CONFIGURACIÓN DEL SISTEMA
===================================================== */

function cargarConfiguracion() {

    const form = $("settingsForm");

    if (!form) return;

    Object.entries(db.configuracion).forEach(([clave, valor]) => {

        if (form.elements[clave]) {

            form.elements[clave].value = valor;

        }

    });

    actualizarEncabezado();

}


function actualizarEncabezado() {

    const titulo = document.querySelector(".event-heading h1");

    if (titulo) {

        titulo.textContent =

            db.configuracion.tournament.toUpperCase();

    }

    const sede = document.querySelector(

        ".event-info span:last-child"

    );

    if (sede) {

        sede.innerHTML = `

            <i data-lucide="map-pin"></i>

            ${escapar(db.configuracion.venue)}

        `;

    }

}


function guardarConfiguracion(e) {

    e.preventDefault();

    const datos = Object.fromEntries(

        new FormData(e.target)

    );

    db.configuracion = {

        ...db.configuracion,

        tournament: datos.tournament.trim(),

        venue: datos.venue.trim()

    };

    avisoGuardado("Configuración actualizada.");

    actualizarEncabezado();

    iconos();

}


/* =====================================================
   30. ACCIONES DINÁMICAS
===================================================== */

function iniciarAccionesDinamicas() {

    document.addEventListener("click", e => {

        const boton = e.target.closest("button");

        if (!boton) return;

        const datos = boton.dataset;

        if (datos.openMatch) {

            abrirEncuentro(datos.openMatch);

        }

        if (datos.editMatch) {

            abrirEncuentro(datos.editMatch, true);

        }

        if (datos.toggleReferee) {

            const arbitro = obtenerArbitro(datos.toggleReferee);

            if (!arbitro) return;

            if (estadoArbitro(arbitro) === "En cancha") {

                notificar("El árbitro está en un encuentro.", "warning");

                return;

            }

            arbitro.estado = arbitro.estado === "Disponible"

                ? "No disponible"

                : "Disponible";

            guardarDatos();

            actualizarTodo();

        }

        if (datos.deleteReferee) {

            const tieneAsignaciones = db.asignaciones.some(

                a => a.arbitro === datos.deleteReferee

            );

            if (tieneAsignaciones) {

                notificar(

                    "El árbitro tiene asignaciones registradas.",

                    "warning"

                );

                return;

            }

            if (!confirm("¿Eliminar este árbitro?")) return;

            db.arbitros = db.arbitros.filter(

                a => a.id !== datos.deleteReferee

            );

            avisoGuardado("Árbitro eliminado.");

            actualizarTodo();

        }

        if (datos.deleteAssignment) {

            const asignacion = db.asignaciones.find(

                a => a.id === datos.deleteAssignment

            );

            const partido = db.partidos.find(

                p => p.id === asignacion?.partido

            );

            if (partido && (

                estaEnJuego(partido) || esFinalizado(partido)

            )) {

                notificar(

                    "No puedes eliminar asignaciones de encuentros activos o finalizados.",

                    "warning"

                );

                return;

            }

            if (!confirm("¿Eliminar esta asignación?")) return;

            db.asignaciones = db.asignaciones.filter(

                a => a.id !== datos.deleteAssignment

            );

            avisoGuardado("Asignación eliminada.");

            actualizarTodo();

        }

        if (datos.resolveIncident) {

            const incidencia = db.incidencias.find(

                i => i.id === datos.resolveIncident

            );

            if (!incidencia) return;

            incidencia.estado = "Resuelta";

            avisoGuardado("Incidencia resuelta.");

            actualizarTodo();

        }

    });

}


/* =====================================================
   31. EVENTOS Y BOTONES PRINCIPALES
===================================================== */

function iniciarEventos() {

    // Editar equipos

    evento("editTeamsBtn", "click", abrirEditorEquipos);

    evento("cancelEditTeamsBtn", "click", cerrarEditorEquipos);

    evento("editTeamsForm", "submit", guardarNombresEquipos);


    // Marcador

    $$("[data-score][data-delta]").forEach(boton => {

        boton.addEventListener("click", () => {

            modificarPuntuacion(

                boton.dataset.score,

                Number(boton.dataset.delta)

            );

        });

    });


    // Cronómetro

    evento("pauseTimerBtn", "click", pausarCronometro);

    evento("resumeTimerBtn", "click", reanudarCronometro);

    evento("resetTimerBtn", "click", reiniciarCronometro);


    // Encuentros

    evento("startMatchBtn", "click", iniciarEncuentro);

    evento("finishMatchBtn", "click", finalizarEncuentro);


    // Árbitros

    evento("addRefereeBtn", "click", () => {

        abrirModal("refereeModal");

    });

    evento("refereeForm", "submit", registrarArbitro);

    evento("searchReferee", "input", renderizarArbitros);

    evento("filterSport", "change", renderizarArbitros);

    evento("filterStatus", "change", renderizarArbitros);


    // Canchas

    evento("addCourtBtn", "click", () => {

        abrirModal("courtModal");

    });

    evento("courtForm", "submit", registrarCancha);


    // Agenda

    evento("addMatchBtn", "click", () => {

        actualizarSelectores();

        const form = $("matchForm");

        if (form?.elements.fecha) {

            form.elements.fecha.value = fechaSeleccionada;

        }

        abrirModal("matchModal");

    });

    evento("matchForm", "submit", registrarPartido);

    evento("agendaDate", "change", renderizarAgenda);

    evento("agendaSport", "change", renderizarAgenda);

    $("matchForm")?.elements.disciplina?.addEventListener(

        "change",

        actualizarCanchasFormulario

    );


    // Asignaciones

    evento("createAssignmentBtn", "click", () => {

        abrirAsignacion();

    });

    evento("nuevaAsignacionBtn", "click", () => {

        abrirAsignacion();

    });

    evento("assignRefereeBtn", "click", () => {

        abrirAsignacion(partidoSeleccionado || "");

    });

    evento("assignmentMatch", "change", actualizarArbitrosAsignacion);

    evento("assignmentForm", "submit", registrarAsignacion);


    // Resultados

    evento("addResultBtn", "click", () => {

        actualizarSelectores();

        abrirModal("resultModal");

    });

    evento("resultMatch", "change", () => {

        const partido = db.partidos.find(

            p => p.id === $("resultMatch").value

        );

        if (!partido) return;

        const form = $("resultForm");

        form.elements.local.value = partido.scoreLocal;

        form.elements.visitante.value = partido.scoreVisitante;

        form.elements.observaciones.value = partido.observaciones || "";

    });

    evento("resultForm", "submit", registrarResultado);


    // Incidencias

    evento("addIncidentBtn", "click", () => {

        actualizarSelectores();

        abrirModal("incidentModal");

    });

    evento("reportIncidentBtn", "click", () => {

        actualizarSelectores();

        if ($("incidentCourt")) {

            $("incidentCourt").value = canchaSeleccionada;

        }

        abrirModal("incidentModal");

    });

    evento("incidentForm", "submit", registrarIncidencia);


    // Notificaciones

    evento("notificationBtn", "click", mostrarNotificaciones);


    // Reportes

    evento("exportReportBtn", "click", exportarReporte);


    // Configuración

    evento("settingsForm", "submit", guardarConfiguracion);

}


/* =====================================================
   32. ACTUALIZACIÓN GENERAL DEL SISTEMA
===================================================== */

function actualizarTodo() {

    actualizarIndicadores();

    renderizarCanchas();

    renderizarMarcador();

    renderizarArbitros();

    renderizarAgenda();

    renderizarAsignaciones();

    renderizarResultados();

    renderizarIncidencias();

    renderizarProximos();

    actualizarSelectores();

    actualizarGraficas();

    iconos();

}


/* =====================================================
   33. INICIALIZACIÓN DEL SISTEMA
===================================================== */

function iniciarSistema() {

    db = cargarDatos();

    if (!obtenerCancha(canchaSeleccionada)) {

        canchaSeleccionada = db.canchas[0]?.id || null;

    }

    actualizarReloj();

    setInterval(actualizarReloj, 1000);

    setInterval(actualizarCronometro, 250);

    iniciarNavegacion();

    iniciarJornadas();

    iniciarPantallaCompleta();

    iniciarEventos();

    iniciarAccionesDinamicas();

    cargarConfiguracion();

    actualizarTodo();

    actualizarBotonPantalla();

    texto(

        "systemStatus",

        "Sistema activo · Modo local"

    );

    console.log(

        "REFEREE CONTROL SYSTEM V1.2 | MOTOLINÍA 2027 | INICIADO"

    );

}


if (document.readyState === "loading") {

    document.addEventListener(

        "DOMContentLoaded",

        iniciarSistema,

        { once: true }

    );

} else {

    iniciarSistema();

}


/* =====================================================
   FIN DEL SISTEMA

   REFEREE CONTROL SYSTEM V1.2

   TORNEO MOTOLINÍA 2027

   UNIVERSIDAD MOTOLINÍA DEL PEDREGAL
===================================================== */
