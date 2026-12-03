
/* =====================================================
   REFEREE CONTROL SYSTEM
   TORNEO MOTOLINÍA 2027
   UNIVERSIDAD MOTOLINÍA DEL PEDREGAL
   JAVASCRIPT PRINCIPAL
===================================================== */

"use strict";

document.addEventListener("DOMContentLoaded", iniciarSistema);

function iniciarSistema() {

    /* =================================================
       01. CONFIGURACIÓN GENERAL
    ================================================= */

    const $ = id => document.getElementById(id);

    const $$ = selector =>
        Array.from(document.querySelectorAll(selector));

    const JORNADAS = [
        "2027-03-10",
        "2027-03-11",
        "2027-03-12",
        "2027-03-13"
    ];

    const STORAGE_KEY = "motolinia_referee_2027_v2";

    let fechaSeleccionada = JORNADAS[0];
    let canchaSeleccionada = "C01";
    let partidoSeleccionado = null;

    const graficas = {};

    const uid = prefijo =>
        prefijo + "-" + Date.now() + "-" +
        Math.random().toString(36).slice(2, 8);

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

    function escapar(valor) {
        return String(valor ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    function iconos() {
        try {
            if (window.lucide) {
                window.lucide.createIcons();
            }
        } catch (error) {
            console.warn("No se pudieron cargar los iconos", error);
        }
    }

    function formatoFecha(fecha) {
        if (!fecha) return "—";

        const valor = new Date(fecha + "T12:00:00");

        return valor.toLocaleDateString("es-MX", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    }


    /* =================================================
       02. RELOJ EN TIEMPO REAL
    ================================================= */

    function actualizarReloj() {

        const hora = new Date().toLocaleTimeString("es-MX", {
            timeZone: "America/Mexico_City",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hourCycle: "h23"
        });

        texto("reloj", hora);
    }

    actualizarReloj();

    setInterval(actualizarReloj, 1000);


    /* =================================================
       03. NAVEGACIÓN PRINCIPAL
    ================================================= */

    function cambiarSeccion(nombre) {

        $$(".page-section").forEach(seccion => {

            const activa = seccion.id === nombre;

            seccion.hidden = !activa;

            seccion.classList.toggle("active", activa);

        });

        $$(".nav-link").forEach(boton => {

            boton.classList.toggle(
                "active",
                boton.dataset.section === nombre
            );

        });

        $("sidebar")?.classList.remove("open");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

        if (nombre === "reportes") {
            actualizarGraficas();
        }

        if (nombre === "dashboard") {
            actualizarGraficas();
        }
    }

    $$(".nav-link[data-section]").forEach(boton => {

        boton.addEventListener("click", () => {

            cambiarSeccion(boton.dataset.section);

        });

    });

    $$("[data-go]").forEach(boton => {

        boton.addEventListener("click", () => {

            cambiarSeccion(boton.dataset.go);

        });

    });

    evento("menuToggle", "click", () => {

        $("sidebar")?.classList.toggle("open");

    });

    evento("fullscreenBtn", "click", async () => {

        try {

            if (!document.fullscreenElement) {

                await document.documentElement.requestFullscreen();

            } else {

                await document.exitFullscreen();

            }

        } catch (error) {

            notificar(
                "La pantalla completa no está disponible.",
                "warning"
            );

        }

    });


    /* =================================================
       04. BASE DE DATOS INICIAL DE DEMOSTRACIÓN
    ================================================= */

    const datosIniciales = {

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
                ubicacion: "Zona deportiva A"
            },

            {
                id: "C02",
                nombre: "Cancha 02",
                disciplina: "Básquetbol",
                ubicacion: "Zona deportiva B"
            },

            {
                id: "C03",
                nombre: "Cancha 03",
                disciplina: "Voleibol",
                ubicacion: "Zona deportiva C"
            },

            {
                id: "C04",
                nombre: "Cancha 04",
                disciplina: "Fútbol",
                ubicacion: "Zona deportiva D"
            }

        ],

        arbitros: [

            {
                id: "ARB-001",
                nombre: "Árbitro de prueba 01",
                disciplina: "Fútbol",
                telefono: "",
                correo: "",
                estado: "Disponible",
                disponibilidad: [...JORNADAS]
            },

            {
                id: "ARB-002",
                nombre: "Árbitro de prueba 02",
                disciplina: "Básquetbol",
                telefono: "",
                correo: "",
                estado: "Disponible",
                disponibilidad: [...JORNADAS]
            },

            {
                id: "ARB-003",
                nombre: "Árbitro de prueba 03",
                disciplina: "Voleibol",
                telefono: "",
                correo: "",
                estado: "Disponible",
                disponibilidad: [...JORNADAS]
            },

            {
                id: "ARB-004",
                nombre: "Árbitro de prueba 04",
                disciplina: "Fútbol",
                telefono: "",
                correo: "",
                estado: "Pendiente",
                disponibilidad: [...JORNADAS]
            }

        ],

        partidos: [

            {
                id: "P001",
                disciplina: "Fútbol",
                categoria: "Secundaria",
                local: "Motolinía A",
                visitante: "Equipo invitado A",
                cancha: "C01",
                fecha: "2027-03-10",
                inicio: "09:00",
                fin: "09:45",
                estado: "Programado",
                marcadorLocal: 0,
                marcadorVisitante: 0,
                inicioReal: null,
                segundos: 0
            },

            {
                id: "P002",
                disciplina: "Básquetbol",
                categoria: "Preparatoria",
                local: "Motolinía B",
                visitante: "Equipo invitado B",
                cancha: "C02",
                fecha: "2027-03-10",
                inicio: "09:30",
                fin: "10:15",
                estado: "Programado",
                marcadorLocal: 0,
                marcadorVisitante: 0,
                inicioReal: null,
                segundos: 0
            },

            {
                id: "P003",
                disciplina: "Voleibol",
                categoria: "Secundaria",
                local: "Motolinía C",
                visitante: "Equipo invitado C",
                cancha: "C03",
                fecha: "2027-03-10",
                inicio: "10:00",
                fin: "10:45",
                estado: "Programado",
                marcadorLocal: 0,
                marcadorVisitante: 0,
                inicioReal: null,
                segundos: 0
            },

            {
                id: "P004",
                disciplina: "Fútbol",
                categoria: "Primaria",
                local: "Equipo A",
                visitante: "Equipo B",
                cancha: "C01",
                fecha: "2027-03-11",
                inicio: "10:00",
                fin: "10:45",
                estado: "Programado",
                marcadorLocal: 0,
                marcadorVisitante: 0,
                inicioReal: null,
                segundos: 0
            },

            {
                id: "P005",
                disciplina: "Básquetbol",
                categoria: "Secundaria",
                local: "Equipo C",
                visitante: "Equipo D",
                cancha: "C02",
                fecha: "2027-03-12",
                inicio: "11:00",
                fin: "11:45",
                estado: "Programado",
                marcadorLocal: 0,
                marcadorVisitante: 0,
                inicioReal: null,
                segundos: 0
            },

            {
                id: "P006",
                disciplina: "Voleibol",
                categoria: "Preparatoria",
                local: "Finalista A",
                visitante: "Finalista B",
                cancha: "C03",
                fecha: "2027-03-13",
                inicio: "12:00",
                fin: "12:45",
                estado: "Programado",
                marcadorLocal: 0,
                marcadorVisitante: 0,
                inicioReal: null,
                segundos: 0
            }

        ],

        asignaciones: [

            {
                id: "AS001",
                partido: "P001",
                arbitro: "ARB-001",
                funcion: "Árbitro principal",
                confirmacion: "Confirmado",
                observaciones: ""
            },

            {
                id: "AS002",
                partido: "P002",
                arbitro: "ARB-002",
                funcion: "Árbitro principal",
                confirmacion: "Confirmado",
                observaciones: ""
            }

        ],

        incidencias: []

    };


    /* =================================================
       05. ALMACENAMIENTO LOCAL
    ================================================= */

    function cargarDatos() {

        try {

            const guardados = localStorage.getItem(STORAGE_KEY);

            if (guardados) {

                const datos = JSON.parse(guardados);

                const listas = [
                    "canchas",
                    "arbitros",
                    "partidos",
                    "asignaciones",
                    "incidencias"
                ];

                if (listas.every(clave =>
                    Array.isArray(datos[clave])
                )) {

                    return {
                        ...datosIniciales,
                        ...datos
                    };

                }

            }

        } catch (error) {

            console.warn("Error al recuperar datos:", error);

        }

        return JSON.parse(JSON.stringify(datosIniciales));
    }

    let db = cargarDatos();

    function guardarDatos() {

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(db)
            );

            return true;

        } catch (error) {

            notificar(
                "No fue posible guardar los datos en este navegador.",
                "error"
            );

            return false;

        }

    }

    function guardarYActualizar(mensaje) {

        const guardado = guardarDatos();

        actualizarTodo();

        if (mensaje && guardado) {
            notificar(mensaje, "success");
        }

    }


    /* =================================================
       06. FUNCIONES DE CONSULTA
    ================================================= */

    function buscarCancha(id) {
        return db.canchas.find(c => c.id === id);
    }

    function buscarArbitro(id) {
        return db.arbitros.find(a => a.id === id);
    }

    function buscarPartido(id) {
        return db.partidos.find(p => p.id === id);
    }

    function asignacionesPartido(id) {

        return db.asignaciones.filter(
            a => a.partido === id
        );

    }

    function arbitroPrincipal(id) {

        const asignacion = asignacionesPartido(id).find(
            a => a.funcion === "Árbitro principal" &&
                 a.confirmacion === "Confirmado"
        );

        return asignacion
            ? buscarArbitro(asignacion.arbitro)
            : null;

    }

    function nombreArbitro(id) {

        return arbitroPrincipal(id)?.nombre ||
            "Sin árbitro";

    }

    function partidosJornada() {

        return db.partidos
            .filter(p => p.fecha === fechaSeleccionada)
            .sort((a, b) => a.inicio.localeCompare(b.inicio));

    }

    function partidosCancha(id) {

        return partidosJornada().filter(
            p => p.cancha === id
        );

    }

    function partidoCancha(id) {

        const partidos = partidosCancha(id);

        return partidos.find(p => p.estado === "En juego") ||
            partidos.find(p => p.estado !== "Finalizado") ||
            partidos[partidos.length - 1] ||
            null;

    }

    function estadoArbitro(arbitro) {

        const activo = db.asignaciones.some(a => {

            const partido = buscarPartido(a.partido);

            return a.arbitro === arbitro.id &&
                a.confirmacion === "Confirmado" &&
                partido?.estado === "En juego";

        });

        return activo ? "En cancha" : arbitro.estado;

    }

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

    function etiquetaEstado(nombre, color) {

        return `
            <span class="status-badge ${color}">
                ${escapar(nombre)}
            </span>
        `;

    }

    function tablaVacia(columnas, mensaje) {

        return `
            <tr>
                <td colspan="${columnas}" class="empty-state">
                    ${escapar(mensaje)}
                </td>
            </tr>
        `;

    }


    /* =================================================
       07. SELECTOR DE JORNADAS
    ================================================= */

    $$(".date-button").forEach(boton => {

        boton.addEventListener("click", () => {

            fechaSeleccionada = boton.dataset.date;

            partidoSeleccionado = null;

            $$(".date-button").forEach(item => {

                const activa =
                    item.dataset.date === fechaSeleccionada;

                item.classList.toggle("active", activa);

                item.setAttribute("aria-pressed", activa);

            });

            actualizarTodo();

            notificar(
                "Jornada: " + formatoFecha(fechaSeleccionada),
                "info"
            );

        });

    });


    /* =================================================
       08. NOTIFICACIONES FLOTANTES
    ================================================= */

    function notificar(mensaje, tipo = "info") {

        const contenedor = $("toastContainer");

        if (!contenedor) return;

        const toast = document.createElement("div");

        toast.className = "toast " + tipo;

        const icono = {
            success: "check-circle",
            error: "circle-alert",
            warning: "triangle-alert",
            info: "info"
        }[tipo] || "info";

        toast.innerHTML = `
            <i data-lucide="${icono}"></i>
            <span>${escapar(mensaje)}</span>
        `;

        contenedor.appendChild(toast);

        iconos();

        setTimeout(() => toast.remove(), 4000);

    }


    /* =================================================
       09. INDICADORES ESTADÍSTICOS
    ================================================= */

    function actualizarIndicadores() {

        const activos = db.arbitros.filter(
            a => estadoArbitro(a) === "En cancha"
        ).length;

        const disponibles = db.arbitros.filter(
            a => estadoArbitro(a) === "Disponible" &&
            a.disponibilidad.includes(fechaSeleccionada)
        ).length;

        const pendientes = db.arbitros.filter(
            a => estadoArbitro(a) === "Pendiente"
        ).length;

        const sinArbitro = partidosJornada().filter(
            p => p.estado !== "Finalizado" &&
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
                i => i.estado !== "Resuelta"
            ).length
        );

    }


    /* =================================================
       10. GRÁFICOS VECTORIALES DE CANCHAS
    ================================================= */

    function graficoCancha(disciplina, activo) {

        const marcador = activo
            ? `
                <circle
                    class="referee-marker"
                    cx="175" cy="110" r="6"
                    fill="#fbbf24"
                    stroke="white"
                    stroke-width="2"
                />
            `
            : "";

        if (disciplina === "Fútbol") {

            return `
                <svg viewBox="0 0 320 180"
                     xmlns="http://www.w3.org/2000/svg">

                    <rect width="320" height="180"
                          rx="8" fill="#17633f"/>

                    ${Array.from({length: 8}, (_, i) => `
                        <rect x="${i * 40}" y="0"
                              width="40" height="180"
                              fill="${i % 2 ? "#ffffff08" : "#00000008"}"/>
                    `).join("")}

                    <g fill="none"
                       stroke="#ffffffcc"
                       stroke-width="1.7">

                        <rect x="15" y="15"
                              width="290" height="150"/>

                        <line x1="160" y1="15"
                              x2="160" y2="165"/>

                        <circle cx="160" cy="90" r="25"/>

                        <rect x="15" y="45"
                              width="50" height="90"/>

                        <rect x="255" y="45"
                              width="50" height="90"/>

                        <rect x="15" y="65"
                              width="20" height="50"/>

                        <rect x="285" y="65"
                              width="20" height="50"/>

                        <rect x="5" y="75"
                              width="10" height="30"/>

                        <rect x="305" y="75"
                              width="10" height="30"/>

                    </g>

                    <circle cx="160" cy="90" r="2"
                            fill="white"/>

                    ${marcador}

                </svg>
            `;

        }

        if (disciplina === "Básquetbol") {

            return `
                <svg viewBox="0 0 320 180"
                     xmlns="http://www.w3.org/2000/svg">

                    <rect width="320" height="180"
                          rx="8" fill="#a66d39"/>

                    ${Array.from({length: 15}, (_, i) => `
                        <line x1="0" y1="${i * 12}"
                              x2="320" y2="${i * 12}"
                              stroke="#ffffff15"/>
                    `).join("")}

                    <g fill="none"
                       stroke="#fff4df"
                       stroke-width="1.7">

                        <rect x="15" y="15"
                              width="290" height="150"/>

                        <line x1="160" y1="15"
                              x2="160" y2="165"/>

                        <circle cx="160" cy="90" r="25"/>

                        <rect x="15" y="60"
                              width="55" height="60"/>

                        <rect x="250" y="60"
                              width="55" height="60"/>

                        <circle cx="70" cy="90" r="30"/>

                        <circle cx="250" cy="90" r="30"/>

                        <path d="M15 25 Q160 90 15 155"/>

                        <path d="M305 25 Q160 90 305 155"/>

                        <circle cx="28" cy="90" r="6"/>

                        <circle cx="292" cy="90" r="6"/>

                    </g>

                    ${marcador}

                </svg>
            `;

        }

        return `
            <svg viewBox="0 0 320 180"
                 xmlns="http://www.w3.org/2000/svg">

                <rect width="320" height="180"
                      rx="8" fill="#236c9b"/>

                <rect x="25" y="25"
                      width="270" height="130"
                      fill="#c58b4b"/>

                <g stroke="white"
                   stroke-width="2"
                   fill="none">

                    <rect x="25" y="25"
                          width="270" height="130"/>

                    <line x1="115" y1="25"
                          x2="115" y2="155"/>

                    <line x1="205" y1="25"
                          x2="205" y2="155"/>

                    <line x1="160" y1="10"
                          x2="160" y2="170"/>

                </g>

                <circle cx="160" cy="10"
                        r="4" fill="#f1f5f9"/>

                <circle cx="160" cy="170"
                        r="4" fill="#f1f5f9"/>

                ${marcador}

            </svg>
        `;

    }


    /* =================================================
       11. RENDERIZAR CANCHAS
    ================================================= */

    function renderizarCanchas() {

        const contenido = db.canchas.map(cancha => {

            const partido = partidoCancha(cancha.id);

            const estado = estadoPartido(partido);

            const seleccionada =
                cancha.id === canchaSeleccionada;

            return `
                <button type="button"
                        class="court-card ${seleccionada ? "selected" : ""}"
                        data-court="${escapar(cancha.id)}">

                    <div class="court-header">

                        <div>
                            <h3>${escapar(cancha.nombre)}</h3>
                            <p>${escapar(cancha.disciplina)}</p>
                        </div>

                        <span class="court-status ${estado.color}">
                            ${estado.texto}
                        </span>

                    </div>

                    <div class="court-graphic">

                        ${graficoCancha(
                            cancha.disciplina,
                            partido?.estado === "En juego"
                        )}

                    </div>

                    <div class="court-details">

                        <span>
                            <i data-lucide="user-round"></i>

                            ${partido
                                ? escapar(nombreArbitro(partido.id))
                                : "Sin encuentro"}
                        </span>

                        <span>
                            <i data-lucide="clock"></i>

                            ${partido
                                ? escapar(partido.inicio + " - " + partido.fin)
                                : "Horario disponible"}
                        </span>

                        <span>
                            <i data-lucide="calendar"></i>

                            ${partidosCancha(cancha.id).length}
                            encuentro(s) en la jornada
                        </span>

                    </div>

                    <div class="court-footer">
                        <span>Consultar actividad</span>
                        <i data-lucide="chevron-right"></i>
                    </div>

                </button>
            `;

        }).join("");

        if ($("courtsGrid")) {
            $("courtsGrid").innerHTML = contenido;
        }

        if ($("allCourtsGrid")) {
            $("allCourtsGrid").innerHTML = contenido;
        }

        iconos();

    }

    document.addEventListener("click", e => {

        const tarjeta = e.target.closest("[data-court]");

        if (!tarjeta) return;

        canchaSeleccionada = tarjeta.dataset.court;

        partidoSeleccionado = null;

        cambiarSeccion("dashboard");

        renderizarCanchas();

        actualizarCanchaSeleccionada();

    });


    /* =================================================
       12. CONTROL DEL ENCUENTRO SELECCIONADO
    ================================================= */

    function obtenerPartidoSeleccionado() {

        const partido = buscarPartido(partidoSeleccionado);

        if (
            partido &&
            partido.fecha === fechaSeleccionada &&
            partido.cancha === canchaSeleccionada
        ) {

            return partido;

        }

        return partidoCancha(canchaSeleccionada);

    }

    function actualizarCanchaSeleccionada() {

        const cancha = buscarCancha(canchaSeleccionada);

        const partido = obtenerPartidoSeleccionado();

        const estado = estadoPartido(partido);

        texto("selectedCourt", cancha?.nombre || "Seleccionar cancha");

        const etiqueta = $("selectedStatus");

        if (etiqueta) {

            etiqueta.className = "court-status " + estado.color;

            etiqueta.textContent = estado.texto;

        }

        texto("teamLocal", partido?.local || "—");
        texto("teamVisitante", partido?.visitante || "—");

        texto("scoreLocal", partido?.marcadorLocal ?? 0);
        texto("scoreVisitante", partido?.marcadorVisitante ?? 0);

        texto(
            "selectedReferee",
            partido ? nombreArbitro(partido.id) : "—"
        );

        texto("selectedCategory", partido?.categoria || "—");

        texto(
            "selectedSchedule",
            partido
                ? partido.inicio + " - " + partido.fin
                : "—"
        );

        texto("selectedDate", formatoFecha(fechaSeleccionada));

        const botones = {

            assignRefereeBtn:
                !partido || partido.estado !== "Programado",

            startMatchBtn:
                !partido ||
                partido.estado !== "Programado" ||
                !arbitroPrincipal(partido.id),

            finishMatchBtn:
                !partido || partido.estado !== "En juego",

            reportIncidentBtn:
                !cancha

        };

        Object.entries(botones).forEach(([id, desactivar]) => {

            if ($(id)) {
                $(id).disabled = desactivar;
            }

        });

        renderizarSelectorPartidos();

        actualizarCronometro();

    }

    function renderizarSelectorPartidos() {

        let selector = $("courtMatchSelector");

        if (!selector) {

            selector = document.createElement("select");

            selector.id = "courtMatchSelector";

            selector.setAttribute(
                "aria-label",
                "Seleccionar encuentro de la cancha"
            );

            const marcador = document.querySelector(".match-score");

            marcador?.before(selector);

            selector.style.marginBottom = "15px";

            selector.addEventListener("change", () => {

                partidoSeleccionado = selector.value;

                actualizarCanchaSeleccionada();

            });

        }

        const partidos = partidosCancha(canchaSeleccionada);

        selector.hidden = partidos.length <= 1;

        selector.innerHTML = partidos.map(p => `

            <option value="${escapar(p.id)}">
                ${escapar(p.inicio + " | " + p.local + " vs " + p.visitante)}
            </option>

        `).join("");

        const partido = obtenerPartidoSeleccionado();

        if (partido) {
            selector.value = partido.id;
        }

    }


    /* =================================================
       13. CRONÓMETRO DEPORTIVO
    ================================================= */

    function segundosPartido(partido) {

        if (!partido) return 0;

        const acumulado = Number(partido.segundos || 0);

        if (
            partido.estado === "En juego" &&
            partido.inicioReal
        ) {

            return acumulado + Math.max(
                0,
                Math.floor(
                    (Date.now() - partido.inicioReal) / 1000
                )
            );

        }

        return acumulado;

    }

    function actualizarCronometro() {

        const partido = obtenerPartidoSeleccionado();

        const segundos = segundosPartido(partido);

        const minutos = Math.floor(segundos / 60);

        const restantes = segundos % 60;

        texto(
            "matchTimer",
            String(minutos).padStart(2, "0") +
            ":" +
            String(restantes).padStart(2, "0")
        );

    }

    setInterval(actualizarCronometro, 1000);

    evento("startMatchBtn", "click", () => {

        const partido = obtenerPartidoSeleccionado();

        if (!partido || partido.estado !== "Programado") {
            return;
        }

        if (!arbitroPrincipal(partido.id)) {

            notificar(
                "Primero debes asignar un árbitro principal.",
                "error"
            );

            return;

        }

        const canchaOcupada = db.partidos.some(p =>
            p.id !== partido.id &&
            p.cancha === partido.cancha &&
            p.estado === "En juego"
        );

        if (canchaOcupada) {

            notificar(
                "Esta cancha ya tiene un encuentro activo.",
                "error"
            );

            return;

        }

        const arbitros = asignacionesPartido(partido.id)
            .filter(a => a.confirmacion === "Confirmado");

        const arbitroOcupado = arbitros.some(a =>
            db.asignaciones.some(otra =>
                otra.partido !== partido.id &&
                otra.arbitro === a.arbitro &&
                otra.confirmacion === "Confirmado" &&
                buscarPartido(otra.partido)?.estado === "En juego"
            )
        );

        if (arbitroOcupado) {

            notificar(
                "Un árbitro asignado está atendiendo otro encuentro.",
                "error"
            );

            return;

        }

        partido.estado = "En juego";
        partido.inicioReal = Date.now();

        guardarYActualizar("Encuentro iniciado correctamente.");

    });

    evento("finishMatchBtn", "click", () => {

        const partido = obtenerPartidoSeleccionado();

        if (!partido || partido.estado !== "En juego") {
            return;
        }

        abrirModal("resultModal");

        $("resultMatch").value = partido.id;

        $("resultForm").elements.local.value =
            partido.marcadorLocal;

        $("resultForm").elements.visitante.value =
            partido.marcadorVisitante;

    });


    /* =================================================
       14. VENTANAS MODALES
    ================================================= */

    function abrirModal(id) {

        const modal = $(id);

        if (!modal) return;

        actualizarSelectores();

        if (!modal.open) {
            modal.showModal();
        }

        iconos();

    }

    function cerrarModal(id) {

        const modal = $(id);

        if (modal?.open) {
            modal.close();
        }

    }

    $$("[data-close]").forEach(boton => {

        boton.addEventListener("click", () => {

            cerrarModal(boton.dataset.close);

        });

    });

    const botonesModal = {

        addRefereeBtn: "refereeModal",
        addCourtBtn: "courtModal",
        addMatchBtn: "matchModal",
        nuevaAsignacionBtn: "assignmentModal",
        createAssignmentBtn: "assignmentModal",
        addResultBtn: "resultModal",
        addIncidentBtn: "incidentModal",
        notificationBtn: "notificationsModal"

    };

    Object.entries(botonesModal).forEach(([boton, modal]) => {

        evento(boton, "click", () => {

            $(modal)?.querySelector("form")?.reset();

            if (modal === "assignmentModal") {

                $("assignmentAlert").hidden = true;

            }

            abrirModal(modal);

            if (modal === "matchModal") {

                $("matchForm").elements.fecha.value =
                    fechaSeleccionada;

            }

        });

    });

    evento("assignRefereeBtn", "click", () => {

        const partido = obtenerPartidoSeleccionado();

        if (!partido) return;

        $("assignmentForm").reset();

        $("assignmentAlert").hidden = true;

        abrirModal("assignmentModal");

        $("assignmentMatch").value = partido.id;

        actualizarArbitrosAsignacion();

    });

    evento("reportIncidentBtn", "click", () => {

        $("incidentForm").reset();

        abrirModal("incidentModal");

        $("incidentCourt").value = canchaSeleccionada;

    });


    /* =================================================
       15. SELECTORES DINÁMICOS
    ================================================= */

    function llenarSelect(id, opciones, mensaje) {

        const select = $(id);

        if (!select) return;

        const anterior = select.value;

        select.innerHTML = `
            <option value="">${escapar(mensaje)}</option>
        ` + opciones.map(opcion => `

            <option value="${escapar(opcion.id)}">
                ${escapar(opcion.nombre)}
            </option>

        `).join("");

        if (opciones.some(o => o.id === anterior)) {

            select.value = anterior;

        }

    }

    function actualizarCanchasFormulario() {

        const disciplina =
            $("matchForm")?.elements.disciplina.value;

        llenarSelect(
            "matchCourt",
            db.canchas
                .filter(c => c.disciplina === disciplina)
                .map(c => ({
                    id: c.id,
                    nombre: c.nombre
                })),
            "Seleccionar cancha"
        );

    }

    function actualizarArbitrosAsignacion() {

        const partido = buscarPartido(
            $("assignmentMatch")?.value
        );

        const arbitros = db.arbitros.filter(a => {

            if (!partido) return true;

            return a.disciplina === partido.disciplina &&
                a.disponibilidad.includes(partido.fecha) &&
                a.estado !== "Pendiente";

        });

        llenarSelect(
            "assignmentReferee",
            arbitros.map(a => ({
                id: a.id,
                nombre: a.nombre + " | " + a.disciplina
            })),
            "Seleccionar árbitro"
        );

    }

    function actualizarSelectores() {

        actualizarCanchasFormulario();

        llenarSelect(
            "incidentCourt",
            db.canchas.map(c => ({
                id: c.id,
                nombre: c.nombre + " | " + c.disciplina
            })),
            "Seleccionar cancha"
        );

        const partidos = db.partidos.map(p => ({
            id: p.id,
            nombre:
                p.fecha + " | " +
                p.inicio + " | " +
                p.local + " vs " + p.visitante
        }));

        llenarSelect(
            "assignmentMatch",
            partidos.filter(p =>
                buscarPartido(p.id)?.estado === "Programado"
            ),
            "Seleccionar partido"
        );

        llenarSelect(
            "resultMatch",
            partidos.filter(p =>
                buscarPartido(p.id)?.estado !== "Programado"
            ),
            "Seleccionar encuentro"
        );

        actualizarArbitrosAsignacion();

    }

    $("matchForm")?.elements.disciplina.addEventListener(
        "change",
        actualizarCanchasFormulario
    );

    evento(
        "assignmentMatch",
        "change",
        actualizarArbitrosAsignacion
    );


    /* =================================================
       16. REGISTRO DE ÁRBITROS
    ================================================= */

    evento("refereeForm", "submit", e => {

        e.preventDefault();

        const formulario = e.target;

        const datos = new FormData(formulario);

        const nombre = String(datos.get("nombre")).trim();

        const disponibilidad = datos.getAll("disponibilidad");

        if (!nombre) {

            notificar("Escribe el nombre del árbitro.", "error");

            return;

        }

        if (!disponibilidad.length) {

            notificar(
                "Selecciona al menos una jornada disponible.",
                "warning"
            );

            return;

        }

        db.arbitros.push({

            id: uid("ARB"),

            nombre,

            disciplina: datos.get("disciplina"),

            telefono: datos.get("telefono"),

            correo: datos.get("correo"),

            estado: datos.get("estado"),

            disponibilidad

        });

        formulario.reset();

        cerrarModal("refereeModal");

        guardarYActualizar("Árbitro registrado correctamente.");

    });


    /* =================================================
       17. REGISTRO DE CANCHAS
    ================================================= */

    evento("courtForm", "submit", e => {

        e.preventDefault();

        const datos = new FormData(e.target);

        const nombre = String(datos.get("nombre")).trim();

        if (!nombre) return;

        const duplicada = db.canchas.some(c =>
            c.nombre.toLowerCase() === nombre.toLowerCase()
        );

        if (duplicada) {

            notificar("Esta cancha ya está registrada.", "error");

            return;

        }

        db.canchas.push({

            id: uid("C"),

            nombre,

            disciplina: datos.get("disciplina"),

            ubicacion: datos.get("ubicacion")

        });

        e.target.reset();

        cerrarModal("courtModal");

        guardarYActualizar("Cancha registrada correctamente.");

    });


    /* =================================================
       18. PROGRAMACIÓN DE ENCUENTROS
    ================================================= */

    function horariosCoinciden(a, b) {

        return a.fecha === b.fecha &&
            a.inicio < b.fin &&
            a.fin > b.inicio;

    }

    evento("matchForm", "submit", e => {

        e.preventDefault();

        const datos = Object.fromEntries(
            new FormData(e.target)
        );

        if (!JORNADAS.includes(datos.fecha)) {

            notificar(
                "Selecciona una fecha oficial del torneo.",
                "error"
            );

            return;

        }

        if (datos.inicio >= datos.fin) {

            notificar(
                "La hora final debe ser posterior a la inicial.",
                "error"
            );

            return;

        }

        const cancha = buscarCancha(datos.cancha);

        if (!cancha || cancha.disciplina !== datos.disciplina) {

            notificar(
                "Selecciona una cancha de la disciplina correcta.",
                "error"
            );

            return;

        }

        datos.local = datos.local.trim();
        datos.visitante = datos.visitante.trim();

        if (
            !datos.local ||
            !datos.visitante ||
            datos.local.toLowerCase() === datos.visitante.toLowerCase()
        ) {

            notificar(
                "Registra dos equipos diferentes.",
                "error"
            );

            return;

        }

        const conflicto = db.partidos.some(p =>
            p.cancha === datos.cancha &&
            horariosCoinciden(p, datos)
        );

        if (conflicto) {

            notificar(
                "La cancha ya está reservada en ese horario.",
                "error"
            );

            return;

        }

        db.partidos.push({

            ...datos,

            id: uid("P"),

            estado: "Programado",

            marcadorLocal: 0,

            marcadorVisitante: 0,

            inicioReal: null,

            segundos: 0

        });

        e.target.reset();

        cerrarModal("matchModal");

        guardarYActualizar("Encuentro programado correctamente.");

    });


    /* =================================================
       19. ASIGNACIONES ARBITRALES
    ================================================= */

    function errorAsignacion(mensaje) {

        const alerta = $("assignmentAlert");

        if (alerta) {

            alerta.hidden = false;

            alerta.textContent = mensaje;

        }

        notificar(mensaje, "error");

    }

    evento("assignmentForm", "submit", e => {

        e.preventDefault();

        $("assignmentAlert").hidden = true;

        const datos = Object.fromEntries(
            new FormData(e.target)
        );

        const partido = buscarPartido(datos.partido);

        const arbitro = buscarArbitro(datos.arbitro);

        if (!partido || !arbitro) {

            errorAsignacion(
                "Selecciona un partido y un árbitro."
            );

            return;

        }

        if (partido.estado !== "Programado") {

            errorAsignacion(
                "El encuentro ya no admite nuevas asignaciones."
            );

            return;

        }

        if (arbitro.disciplina !== partido.disciplina) {

            errorAsignacion(
                "La disciplina del árbitro no coincide."
            );

            return;

        }

        if (
            arbitro.estado === "Pendiente" ||
            !arbitro.disponibilidad.includes(partido.fecha)
        ) {

            errorAsignacion(
                "El árbitro no está disponible para esa jornada."
            );

            return;

        }

        const duplicada = db.asignaciones.some(a =>
            a.partido === partido.id &&
            a.arbitro === arbitro.id
        );

        if (duplicada) {

            errorAsignacion(
                "Este árbitro ya está asignado al encuentro."
            );

            return;

        }

        const conflicto = db.asignaciones.some(a => {

            if (a.arbitro !== arbitro.id) return false;

            const otro = buscarPartido(a.partido);

            return otro && horariosCoinciden(otro, partido);

        });

        if (conflicto) {

            errorAsignacion(
                "El árbitro tiene otro encuentro en ese horario."
            );

            return;

        }

        if (
            datos.funcion === "Árbitro principal" &&
            arbitroPrincipal(partido.id)
        ) {

            errorAsignacion(
                "Este encuentro ya tiene un árbitro principal."
            );

            return;

        }

        db.asignaciones.push({

            ...datos,

            id: uid("AS"),

            confirmacion: "Confirmado"

        });

        e.target.reset();

        cerrarModal("assignmentModal");

        guardarYActualizar("Asignación arbitral registrada.");

    });


    /* =================================================
       20. REGISTRO DE RESULTADOS
    ================================================= */

    evento("resultForm", "submit", e => {

        e.preventDefault();

        const datos = Object.fromEntries(
            new FormData(e.target)
        );

        const partido = buscarPartido(datos.partido);

        if (!partido || partido.estado === "Programado") {

            notificar(
                "Selecciona un encuentro iniciado o finalizado.",
                "error"
            );

            return;

        }

        const local = Number(datos.local);

        const visitante = Number(datos.visitante);

        if (
            !Number.isInteger(local) ||
            !Number.isInteger(visitante) ||
            local < 0 ||
            visitante < 0
        ) {

            notificar("El marcador no es válido.", "error");

            return;

        }

        partido.segundos = segundosPartido(partido);

        partido.inicioReal = null;

        partido.marcadorLocal = local;

        partido.marcadorVisitante = visitante;

        partido.observaciones = datos.observaciones;

        partido.estado = "Finalizado";

        e.target.reset();

        cerrarModal("resultModal");

        guardarYActualizar("Resultado guardado. Encuentro finalizado.");

    });


    /* =================================================
       21. REGISTRO DE INCIDENCIAS
    ================================================= */

    evento("incidentForm", "submit", e => {

        e.preventDefault();

        const datos = Object.fromEntries(
            new FormData(e.target)
        );

        if (!buscarCancha(datos.cancha)) return;

        if (!datos.descripcion.trim()) {

            notificar(
                "Escribe la descripción de la incidencia.",
                "error"
            );

            return;

        }

        db.incidencias.push({

            ...datos,

            id: uid("INC"),

            fecha: fechaSeleccionada,

            registro: new Date().toISOString(),

            estado: "Pendiente"

        });

        e.target.reset();

        cerrarModal("incidentModal");

        guardarYActualizar("Incidencia registrada correctamente.");

    });


    /* =================================================
       22. TABLA DE ÁRBITROS
    ================================================= */

    function botonAccion(accion, id, icono, titulo) {

        return `
            <button type="button"
                    class="icon-button"
                    data-action="${escapar(accion)}"
                    data-id="${escapar(id)}"
                    title="${escapar(titulo)}"
                    aria-label="${escapar(titulo)}">

                <i data-lucide="${escapar(icono)}"></i>

            </button>
        `;

    }

    function renderizarArbitros() {

        const tabla = $("refereesTable");

        if (!tabla) return;

        const busqueda = (
            $("searchReferee")?.value || ""
        ).toLowerCase();

        const disciplina = $("filterSport")?.value || "";

        const estado = $("filterStatus")?.value || "";

        const arbitros = db.arbitros.filter(a =>

            a.nombre.toLowerCase().includes(busqueda) &&

            (!disciplina || a.disciplina === disciplina) &&

            (!estado || estadoArbitro(a) === estado)

        );

        tabla.innerHTML = arbitros.map(a => {

            const actual = estadoArbitro(a);

            const color =
                actual === "En cancha" ? "green" :
                actual === "Pendiente" ? "orange" : "blue";

            const cantidad = db.asignaciones.filter(
                asignacion => asignacion.arbitro === a.id
            ).length;

            return `
                <tr>

                    <td>${escapar(a.id)}</td>

                    <td><strong>${escapar(a.nombre)}</strong></td>

                    <td>${escapar(a.disciplina)}</td>

                    <td>${escapar(a.telefono || "—")}</td>

                    <td>${cantidad}</td>

                    <td>${etiquetaEstado(actual, color)}</td>

                    <td>

                        ${botonAccion(
                            "cambiar-arbitro",
                            a.id,
                            "refresh-cw",
                            "Cambiar disponibilidad"
                        )}

                        ${botonAccion(
                            "eliminar-arbitro",
                            a.id,
                            "trash-2",
                            "Eliminar árbitro"
                        )}

                    </td>

                </tr>
            `;

        }).join("") || tablaVacia(
            7,
            "No se encontraron árbitros."
        );

        iconos();

    }

    evento("searchReferee", "input", renderizarArbitros);

    evento("filterSport", "change", renderizarArbitros);

    evento("filterStatus", "change", renderizarArbitros);


    /* =================================================
       23. AGENDA DEPORTIVA
    ================================================= */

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

                    <td>${escapar(p.fecha)}</td>

                    <td>${escapar(p.inicio)}</td>

                    <td>${escapar(p.fin)}</td>

                    <td>${escapar(p.disciplina)}</td>

                    <td>${escapar(p.categoria)}</td>

                    <td>
                        <strong>
                            ${escapar(p.local)} vs
                            ${escapar(p.visitante)}
                        </strong>
                    </td>

                    <td>
                        ${escapar(buscarCancha(p.cancha)?.nombre || "—")}
                    </td>

                    <td>${escapar(nombreArbitro(p.id))}</td>

                    <td>${etiquetaEstado(estado.texto, estado.color)}</td>

                    <td>

                        ${botonAccion(
                            "ver-partido",
                            p.id,
                            "eye",
                            "Consultar encuentro"
                        )}

                        ${p.estado === "Programado"
                            ? botonAccion(
                                "eliminar-partido",
                                p.id,
                                "trash-2",
                                "Eliminar encuentro"
                            )
                            : ""}

                    </td>

                </tr>
            `;

        }).join("") || tablaVacia(
            10,
            "No hay encuentros programados."
        );

        iconos();

    }

    evento("agendaDate", "change", renderizarAgenda);

    evento("agendaSport", "change", renderizarAgenda);


    /* =================================================
       24. PRÓXIMOS ENCUENTROS
    ================================================= */

    function renderizarProximos() {

        const tabla = $("upcomingMatches");

        if (!tabla) return;

        tabla.innerHTML = partidosJornada()
            .filter(p => p.estado !== "Finalizado")
            .map(p => {

                const estado = estadoPartido(p);

                return `
                    <tr>

                        <td>${escapar(p.inicio)}</td>

                        <td>${escapar(p.disciplina)}</td>

                        <td>
                            ${escapar(p.local)} vs
                            ${escapar(p.visitante)}
                        </td>

                        <td>
                            ${escapar(buscarCancha(p.cancha)?.nombre || "—")}
                        </td>

                        <td>${escapar(nombreArbitro(p.id))}</td>

                        <td>
                            ${etiquetaEstado(estado.texto, estado.color)}
                        </td>

                    </tr>
                `;

            }).join("") || tablaVacia(
                6,
                "No hay encuentros pendientes para esta jornada."
            );

    }


    /* =================================================
       25. TABLA DE ASIGNACIONES
    ================================================= */

    function renderizarAsignaciones() {

        const tabla = $("assignmentsTable");

        if (!tabla) return;

        tabla.innerHTML = db.asignaciones.map(a => {

            const partido = buscarPartido(a.partido);

            const arbitro = buscarArbitro(a.arbitro);

            if (!partido || !arbitro) return "";

            return `
                <tr>

                    <td>

                        <strong>${escapar(arbitro.nombre)}</strong>

                        <br>

                        <small>${escapar(a.funcion)}</small>

                    </td>

                    <td>${escapar(partido.disciplina)}</td>

                    <td>
                        ${escapar(buscarCancha(partido.cancha)?.nombre || "—")}
                    </td>

                    <td>${escapar(partido.fecha)}</td>

                    <td>
                        ${escapar(partido.inicio)} -
                        ${escapar(partido.fin)}
                    </td>

                    <td>
                        ${etiquetaEstado(a.confirmacion, "green")}
                    </td>

                    <td>

                        ${partido.estado === "Programado"
                            ? botonAccion(
                                "eliminar-asignacion",
                                a.id,
                                "trash-2",
                                "Retirar asignación"
                            )
                            : "—"}

                    </td>

                </tr>
            `;

        }).join("") || tablaVacia(
            7,
            "No existen asignaciones arbitrales."
        );

        iconos();

    }


    /* =================================================
       26. TABLA DE RESULTADOS
    ================================================= */

    function renderizarResultados() {

        const tabla = $("resultsTable");

        if (!tabla) return;

        tabla.innerHTML = db.partidos
            .filter(p => p.estado === "Finalizado")
            .map(p => `

                <tr>

                    <td>${escapar(p.fecha)}</td>

                    <td>${escapar(p.disciplina)}</td>

                    <td>${escapar(p.local)}</td>

                    <td>

                        <strong style="font-size:18px;color:#75aaff">

                            ${p.marcadorLocal} -
                            ${p.marcadorVisitante}

                        </strong>

                    </td>

                    <td>${escapar(p.visitante)}</td>

                    <td>${escapar(nombreArbitro(p.id))}</td>

                    <td>
                        ${etiquetaEstado("Finalizado", "blue")}
                    </td>

                </tr>

            `).join("") || tablaVacia(
                7,
                "Todavía no existen resultados registrados."
            );

    }


    /* =================================================
       27. TABLA DE INCIDENCIAS
    ================================================= */

    function renderizarIncidencias() {

        const tabla = $("incidentsTable");

        if (!tabla) return;

        tabla.innerHTML = db.incidencias.map(i => {

            const color =

                i.prioridad === "Urgente" ? "red" :

                i.prioridad === "Alta" ? "red" :

                i.prioridad === "Media" ? "orange" : "blue";

            return `
                <tr>

                    <td>${escapar(i.id)}</td>

                    <td>${escapar(i.fecha)}</td>

                    <td>
                        ${escapar(buscarCancha(i.cancha)?.nombre || "—")}
                    </td>

                    <td>${escapar(i.tipo)}</td>

                    <td style="white-space:normal;min-width:180px">
                        ${escapar(i.descripcion)}
                    </td>

                    <td>
                        ${etiquetaEstado(i.prioridad, color)}
                    </td>

                    <td>

                        ${etiquetaEstado(
                            i.estado,
                            i.estado === "Resuelta" ? "green" : "orange"
                        )}

                    </td>

                    <td>

                        ${i.estado !== "Resuelta"
                            ? botonAccion(
                                "resolver-incidencia",
                                i.id,
                                "check",
                                "Marcar como resuelta"
                            )
                            : "—"}

                    </td>

                </tr>
            `;

        }).join("") || tablaVacia(
            8,
            "No hay incidencias registradas."
        );

        iconos();

    }


    /* =================================================
       28. ACCIONES ADMINISTRATIVAS
    ================================================= */

    document.addEventListener("click", e => {

        const boton = e.target.closest("[data-action]");

        if (!boton) return;

        const accion = boton.dataset.action;

        const id = boton.dataset.id;

        switch (accion) {

            case "cambiar-arbitro": {

                const arbitro = buscarArbitro(id);

                if (!arbitro) return;

                if (estadoArbitro(arbitro) === "En cancha") {

                    notificar(
                        "El árbitro está atendiendo un encuentro.",
                        "warning"
                    );

                    return;

                }

                const tieneAsignaciones = db.asignaciones.some(a =>
                    a.arbitro === id &&
                    buscarPartido(a.partido)?.estado === "Programado"
                );

                if (
                    arbitro.estado === "Disponible" &&
                    tieneAsignaciones
                ) {

                    notificar(
                        "Retira sus asignaciones futuras antes de cambiar su estado.",
                        "warning"
                    );

                    return;

                }

                arbitro.estado =
                    arbitro.estado === "Pendiente"
                        ? "Disponible"
                        : "Pendiente";

                guardarYActualizar("Estado arbitral actualizado.");

                break;

            }

            case "eliminar-arbitro": {

                if (db.asignaciones.some(a => a.arbitro === id)) {

                    notificar(
                        "No puedes eliminar un árbitro con asignaciones.",
                        "error"
                    );

                    return;

                }

                if (!confirm("¿Eliminar este árbitro?")) return;

                db.arbitros = db.arbitros.filter(a => a.id !== id);

                guardarYActualizar("Árbitro eliminado.");

                break;

            }

            case "eliminar-asignacion": {

                const asignacion = db.asignaciones.find(
                    a => a.id === id
                );

                if (
                    !asignacion ||
                    buscarPartido(asignacion.partido)?.estado !== "Programado"
                ) return;

                if (!confirm("¿Retirar esta asignación?")) return;

                db.asignaciones = db.asignaciones.filter(
                    a => a.id !== id
                );

                guardarYActualizar("Asignación retirada.");

                break;

            }

            case "eliminar-partido": {

                const partido = buscarPartido(id);

                if (!partido || partido.estado !== "Programado") {
                    return;
                }

                if (!confirm(
                    "¿Eliminar el encuentro y sus asignaciones?"
                )) return;

                db.partidos = db.partidos.filter(p => p.id !== id);

                db.asignaciones = db.asignaciones.filter(
                    a => a.partido !== id
                );

                guardarYActualizar("Encuentro eliminado.");

                break;

            }

            case "resolver-incidencia": {

                const incidencia = db.incidencias.find(
                    i => i.id === id
                );

                if (!incidencia) return;

                incidencia.estado = "Resuelta";

                guardarYActualizar("Incidencia resuelta.");

                break;

            }

            case "ver-partido": {

                const partido = buscarPartido(id);

                if (!partido) return;

                fechaSeleccionada = partido.fecha;

                canchaSeleccionada = partido.cancha;

                partidoSeleccionado = partido.id;

                $$(".date-button").forEach(b => {

                    b.classList.toggle(
                        "active",
                        b.dataset.date === fechaSeleccionada
                    );

                });

                cambiarSeccion("dashboard");

                actualizarTodo();

                break;

            }

        }

    });


    /* =================================================
       29. CENTRO DE NOTIFICACIONES
    ================================================= */

    function actualizarNotificaciones() {

        const contenedor = $("notificationsList");

        if (!contenedor) return;

        const pendientes = db.incidencias.filter(
            i => i.estado !== "Resuelta"
        );

        const sinArbitro = db.partidos.filter(
            p => p.estado === "Programado" &&
            !arbitroPrincipal(p.id)
        );

        const avisos = [

            ...pendientes.map(i => ({

                titulo: i.tipo,

                descripcion:
                    (buscarCancha(i.cancha)?.nombre || "") +
                    " | " + i.prioridad +
                    " | " + i.descripcion

            })),

            ...sinArbitro.map(p => ({

                titulo: "Encuentro sin árbitro principal",

                descripcion:
                    p.fecha + " | " +
                    p.local + " vs " + p.visitante

            }))

        ];

        contenedor.innerHTML = avisos.map(a => `

            <div>

                <strong>${escapar(a.titulo)}</strong>

                <p>${escapar(a.descripcion)}</p>

            </div>

        `).join("") || "<p>No hay notificaciones pendientes.</p>";

    }


    /* =================================================
       30. GRÁFICAS ESTADÍSTICAS
    ================================================= */

    function crearGrafica(id, tipo, etiquetas, datasets) {

        if (!window.Chart || !$(id)) return;

        const canvas = $(id);

        if (canvas.closest("[hidden]")) return;

        if (graficas[id]) {

            graficas[id].data.labels = etiquetas;

            graficas[id].data.datasets = datasets;

            graficas[id].update();

            return;

        }

        const circular = tipo === "doughnut" || tipo === "pie";

        graficas[id] = new Chart(canvas, {

            type: tipo,

            data: {
                labels: etiquetas,
                datasets
            },

            options: {

                responsive: true,

                maintainAspectRatio: false,

                ...(circular ? {cutout: "68%"} : {}),

                plugins: {

                    legend: {

                        display: true,

                        position: "bottom",

                        labels: {

                            color: "#94a3b8",

                            padding: 14,

                            boxWidth: 10,

                            usePointStyle: true,

                            font: {
                                size: 10
                            }

                        }

                    }

                },

                scales: circular ? {} : {

                    x: {

                        ticks: {
                            color: "#94a3b8",
                            font: {size: 10}
                        },

                        grid: {
                            color: "#263750"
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

            }

        });

    }

    function actualizarGraficas() {

        if (!window.Chart) return;

        try {

            const activos = db.arbitros.filter(
                a => estadoArbitro(a) === "En cancha"
            ).length;

            const disponibles = db.arbitros.filter(
                a => estadoArbitro(a) === "Disponible" &&
                a.disponibilidad.includes(fechaSeleccionada)
            ).length;

            const pendientes = db.arbitros.filter(
                a => estadoArbitro(a) === "Pendiente"
            ).length;

            const noDisponibles = Math.max(
                0,
                db.arbitros.length -
                activos - disponibles - pendientes
            );

            crearGrafica(

                "refereesChart",

                "doughnut",

                [
                    "En cancha",
                    "Disponibles",
                    "Pendientes",
                    "No disponibles"
                ],

                [{

                    data: [
                        activos,
                        disponibles,
                        pendientes,
                        noDisponibles
                    ],

                    backgroundColor: [
                        "#36d399",
                        "#397df5",
                        "#f4b740",
                        "#64748b"
                    ],

                    borderWidth: 0,

                    hoverOffset: 6

                }]

            );

            crearGrafica(

                "matchesChart",

                "bar",

                ["10 MAR", "11 MAR", "12 MAR", "13 MAR"],

                [

                    {

                        label: "Con árbitro",

                        data: JORNADAS.map(fecha =>
                            db.partidos.filter(p =>
                                p.fecha === fecha &&
                                arbitroPrincipal(p.id)
                            ).length
                        ),

                        backgroundColor: "#36d399",

                        borderRadius: 5

                    },

                    {

                        label: "Sin árbitro",

                        data: JORNADAS.map(fecha =>
                            db.partidos.filter(p =>
                                p.fecha === fecha &&
                                !arbitroPrincipal(p.id)
                            ).length
                        ),

                        backgroundColor: "#f87171",

                        borderRadius: 5

                    }

                ]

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

                [{

                    data: deportes.map(deporte =>
                        partidosJornada().filter(
                            p => p.disciplina === deporte
                        ).length
                    ),

                    backgroundColor: [
                        "#36d399",
                        "#f4b740",
                        "#397df5"
                    ],

                    borderWidth: 0

                }]

            );

            crearGrafica(

                "workloadChart",

                "bar",

                db.arbitros.map(a => a.nombre),

                [{

                    label: "Encuentros asignados",

                    data: db.arbitros.map(a =>
                        db.asignaciones.filter(
                            item => item.arbitro === a.id
                        ).length
                    ),

                    backgroundColor: "#397df5",

                    borderRadius: 5

                }]

            );

            crearGrafica(

                "incidentsChart",

                "bar",

                ["10 MAR", "11 MAR", "12 MAR", "13 MAR"],

                [{

                    label: "Incidencias",

                    data: JORNADAS.map(fecha =>
                        db.incidencias.filter(
                            i => i.fecha === fecha
                        ).length
                    ),

                    backgroundColor: "#f87171",

                    borderRadius: 5

                }]

            );

        } catch (error) {

            console.warn("Error en las gráficas:", error);

        }

    }


    /* =================================================
       31. EXPORTACIÓN DE REPORTES CSV
    ================================================= */

    function celdaCSV(valor) {

        let contenido = String(valor ?? "");

        // Evita interpretar datos como fórmulas de Excel.
        if (/^[\s]*[=+\-@]/.test(contenido)) {

            contenido = "'" + contenido;

        }

        return '"' + contenido.replace(/"/g, '""') + '"';

    }

    evento("exportReportBtn", "click", () => {

        const filas = [

            [
                "Fecha",
                "Hora inicio",
                "Hora fin",
                "Disciplina",
                "Categoría",
                "Cancha",
                "Equipo local",
                "Equipo visitante",
                "Árbitro principal",
                "Marcador local",
                "Marcador visitante",
                "Estado"
            ],

            ...db.partidos.map(p => [

                p.fecha,

                p.inicio,

                p.fin,

                p.disciplina,

                p.categoria,

                buscarCancha(p.cancha)?.nombre || "",

                p.local,

                p.visitante,

                nombreArbitro(p.id),

                p.estado === "Finalizado" ? p.marcadorLocal : "",

                p.estado === "Finalizado" ? p.marcadorVisitante : "",

                estadoPartido(p).texto

            ])

        ];

        const csv = "\uFEFF" + filas.map(fila =>
            fila.map(celdaCSV).join(",")
        ).join("\r\n");

        const archivo = new Blob(
            [csv],
            {type: "text/csv;charset=utf-8;"}
        );

        const url = URL.createObjectURL(archivo);

        const enlace = document.createElement("a");

        enlace.href = url;

        enlace.download = "Reporte_Torneo_Motolinia_2027.csv";

        document.body.appendChild(enlace);

        enlace.click();

        enlace.remove();

        setTimeout(() => URL.revokeObjectURL(url), 1000);

        notificar("Reporte CSV generado.", "success");

    });


    /* =================================================
       32. CONFIGURACIÓN DEL TORNEO
    ================================================= */

    function cargarConfiguracion() {

        const formulario = $("settingsForm");

        if (!formulario) return;

        Object.entries(db.configuracion).forEach(([clave, valor]) => {

            if (formulario.elements[clave]) {

                formulario.elements[clave].value = valor;

            }

        });

        const titulo = document.querySelector(".topbar h1");

        if (titulo) {

            titulo.textContent =
                db.configuracion.tournament.toUpperCase();

        }

        const sede = document.querySelector(
            ".topbar .event-info span:nth-child(2)"
        );

        if (sede) {

            sede.innerHTML = `
                <i data-lucide="map-pin"></i>
                ${escapar(db.configuracion.venue)}
            `;

        }

    }

    evento("settingsForm", "submit", e => {

        e.preventDefault();

        const datos = Object.fromEntries(
            new FormData(e.target)
        );

        db.configuracion = {

            ...db.configuracion,

            tournament: datos.tournament.trim(),

            venue: datos.venue.trim()

        };

        cargarConfiguracion();

        guardarYActualizar("Configuración guardada.");

    });


    /* =================================================
       33. ACTUALIZACIÓN GENERAL DEL SISTEMA
    ================================================= */

    function actualizarTodo() {

        actualizarIndicadores();

        renderizarCanchas();

        actualizarCanchaSeleccionada();

        renderizarArbitros();

        renderizarAgenda();

        renderizarProximos();

        renderizarAsignaciones();

        renderizarResultados();

        renderizarIncidencias();

        actualizarNotificaciones();

        actualizarSelectores();

        actualizarGraficas();

        iconos();

    }


    /* =================================================
       34. REINICIO DE DATOS DE DEMOSTRACIÓN
    ================================================= */

    const configuracion = $("settingsForm");

    if (configuracion) {

        const boton = document.createElement("button");

        boton.type = "button";

        boton.className = "btn btn-danger";

        boton.textContent = "Eliminar datos de demostración y registros locales";

        boton.addEventListener("click", () => {

            const aceptar = confirm(

                "Se eliminarán todas las canchas, árbitros, " +
                "encuentros, asignaciones e incidencias de este navegador. " +
                "¿Deseas continuar?"

            );

            if (!aceptar) return;

            db.canchas = [];

            db.arbitros = [];

            db.partidos = [];

            db.asignaciones = [];

            db.incidencias = [];

            canchaSeleccionada = null;

            partidoSeleccionado = null;

            guardarYActualizar(
                "Datos eliminados. Sistema listo para nuevos registros."
            );

        });

        configuracion.appendChild(boton);

    }


    /* =================================================
       35. INICIALIZACIÓN
    ================================================= */

    cargarConfiguracion();

    if (!buscarCancha(canchaSeleccionada)) {

        canchaSeleccionada = db.canchas[0]?.id || null;

    }

    actualizarTodo();

    texto("systemStatus", "Sistema activo · Modo local");

    console.log(
        "REFEREE CONTROL SYSTEM | MOTOLINÍA 2027 | INICIADO"
    );

}

/* =====================================================
   FIN DEL ARCHIVO SCRIPT.JS
===================================================== */
