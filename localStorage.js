// ===================== VARIABLES GLOBALES ===================== //
let USUARIOS = {
    admin: "admin123",
    usuario: "1234", 
    demo: "demo"
};
let usuarioActual = null;
let peliculasGlobales = [];
let peliculaEnEdicion = null;

// ===================== INICIALIZACIÓN ===================== //
document.addEventListener("DOMContentLoaded", () => {
    console.log(" App iniciando...");
    inicializarApp();
    eventos();
});

function inicializarApp() {
    cargarUsuariosRegistrados();
    
    // Verificar usuario logueado
    let userLogged = localStorage.getItem("usuarioActual");
    if(userLogged) {
        usuarioActual = JSON.parse(userLogged);
        mostrarDashboard();
    }
    
    // Cargar películas de ejemplo
    if(!localStorage.getItem("peliculas")) {
        cargarDatosEjemplo();
    }
}

function cargarUsuariosRegistrados() {
    let usuariosRegistrados = JSON.parse(localStorage.getItem("usuariosRegistrados")) || {};
    Object.assign(USUARIOS, usuariosRegistrados);
}

// ===================== EVENTOS ===================== //
function eventos() {
    // Login/Registro
    document.querySelector("#formLogin").addEventListener("submit", login);
    document.querySelector("#formRegistro").addEventListener("submit", register);
    
    // SLIDER BOTONES
    document.getElementById("sliderPrev")?.addEventListener("click", () => scrollSlider(-1));
    document.getElementById("sliderNext")?.addEventListener("click", () => scrollSlider(1));
    
    // Películas
    document.querySelector("#btnGuardarPelicula").addEventListener("click", guardarPeliculas);
    document.querySelector("#inputBuscar").addEventListener("input", (e) => {
        filtrarPeliculasNombre(e.target.value);
    });
}

// ===================== AUTENTICACIÓN ===================== //
function login(e) {
    e.preventDefault();
    let user = document.querySelector("#inputUser").value.trim();
    let password = document.querySelector("#inputPassword").value;

    if(USUARIOS[user] && USUARIOS[user] === password) {
        usuarioActual = user;
        localStorage.setItem("usuarioActual", JSON.stringify(user));
        mostrarDashboard();
        document.querySelector("#formLogin").reset();
        console.log(" Login exitoso:", user);
    } else {
        alert(" Usuario o contraseña incorrectos");
    }
}

function mostrarDashboard() {
    document.querySelector("#loginSection").style.display = "none";
    document.querySelector("#btnLogin").style.display = "none";
    document.querySelector("#dashboard").style.display = "block";
    document.querySelector("#mainContent").style.display = "block";
    document.querySelector("#btnLogout").style.display = "block";
    document.querySelector("#btnAgregar").style.display = "block";
    document.querySelector("#userLogged").textContent = usuarioActual;
    cargarPeliculas();
}

function mostrarLogin() {
    document.querySelector("#loginSection").style.display = "flex";
    document.querySelector("#btnLogin").style.display = "block";
    document.querySelector("#dashboard").style.display = "none";
    document.querySelector("#mainContent").style.display = "none";
    document.querySelector("#btnLogout").style.display = "none";
    document.querySelector("#btnAgregar").style.display = "none";
}

function logout() {
    if(confirm("¿Deseas cerrar sesión?")) {
        localStorage.removeItem("usuarioActual");
        usuarioActual = null;
        mostrarLogin();
    }
}

function register(e) {
    e.preventDefault();
    
    // VALIDACIONES ARREGLADAS ✅ ORDENADAS
    let nombre = document.querySelector("#inputNombre").value.trim();
    let email = document.querySelector("#inputEmail").value.trim();
    let user = document.querySelector("#inputUserReg").value.trim();
    let password = document.querySelector("#inputPasswordReg").value;
    let confirmPassword = document.querySelector("#inputConfirmPassword").value;

    if(!nombre || !email || !user || !password || !confirmPassword) {
        return alert(" Completa todos los campos");
    }
    if(user.length < 4) {
        return alert(" Usuario mínimo 4 caracteres");
    }
    if(password.length < 6) {
        return alert(" Contraseña mínimo 6 caracteres");
    }
    if(password !== confirmPassword) {
        return alert(" Las contraseñas no coinciden");
    }
    if(USUARIOS[user]) {
        return alert(" El usuario ya existe");
    }

    // Registro exitoso
    USUARIOS[user] = password;
    let usuariosRegistrados = JSON.parse(localStorage.getItem("usuariosRegistrados")) || {};
    usuariosRegistrados[user] = password;
    localStorage.setItem("usuariosRegistrados", JSON.stringify(usuariosRegistrados));
    
    alert(` Registro exitoso ${nombre}! Ya puedes iniciar sesión`);
    document.querySelector("#formRegistro").reset();
    document.querySelector("#login-tab").click();
}

// ===================== PELÍCULAS ===================== //
function cargarDatosEjemplo() {
    let peliculasEjemplo = [
        { id: 1, titulo: "Inception", genero: "CienciaFiccion", director: "Christopher Nolan", ano: 2010, calificacion: 8.8, descripcion: "Un ladrón que entra en los sueños...", imagen: "https://pics.filmaffinity.com/Inception-261603915-large.jpg", fecha: new Date() },
        { id: 2, titulo: "The Dark Knight", genero: "Accion", director: "Christopher Nolan", ano: 2008, calificacion: 9.0, descripcion: "Batman contra el Joker...", imagen: "https://static.wikia.nocookie-net/batman/images/4/4b/Espanol_3584-1-.jpg", fecha: new Date() },
        { id: 3, titulo: "Interstellar", genero: "CienciaFiccion", director: "Christopher Nolan", ano: 2014, calificacion: 9.9, descripcion: "Exploradores espaciales buscan nuevo hogar...", imagen: "https://pics.filmaffinity.com/Interstellar-366875261-large.jpg", fecha: new Date() },
        { id: 4, titulo: "The Godfather", genero: "Crime", director: "Francis Ford Coppola", ano: 1972, calificacion: 8.5, descripcion: "Historia de la mafia Corleone...", imagen: "https://pics.filmaffinity.com/El_padrino-993414333-large.jpg", fecha: new Date() }
    ];
    localStorage.setItem("peliculas", JSON.stringify(peliculasEjemplo));
}

function cargarPeliculas() {
    let peliculas = localStorage.getItem("peliculas");
    peliculasGlobales = peliculas ? JSON.parse(peliculas) : [];
    renderizarGrid(peliculasGlobales);
    renderizarSlider();
}

function renderizarGrid(pelis) {
    let grid = document.querySelector("#gridPeliculas");
    let sinResultados = document.querySelector("#sinResultados");

    if(pelis.length === 0) {
        grid.innerHTML = "";
        sinResultados.style.display = "block";
        return;
    }

    sinResultados.style.display = "none";
    grid.innerHTML = pelis.map(p => `
        <div class="col-xl-3 col-lg-4 col-md-6">
            <div class="movie-card h-100">
                <img src="${p.imagen}" class="movie-image" onerror="this.src='https://via.placeholder.com/300x250/667eea/ffffff?text=🎥+Sin+Imagen'">
                <div class="p-3">
                    <h5 class="movie-title">${p.titulo}</h5>
                    <span class="badge bg-secondary">${p.genero}</span>
                    <div class="movie-meta mt-2"><b>${p.ano}</b> - ${p.director}</div>
                    <div class="movie-rating mt-2">⭐ ${p.calificacion}/10</div>
                    <p class="movie-description small mt-2">${p.descripcion.substring(0, 100)}...</p>
                    <div class="movie-actions mt-3">
                        <button class="btn btn-info btn-sm me-1" onclick="verDetalles(${p.id})">
                            <i class="bi bi-eye"></i> Ver
                        </button>
                        <button class="btn btn-warning btn-sm me-1" onclick="editarPelicula(${p.id})">
                            <i class="bi bi-pencil"></i> Editar
                        </button>
                        <button class="btn btn-danger btn-sm" onclick="eliminarPelicula(${p.id})">
                            <i class="bi bi-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `).join("");
}

function renderizarSlider() {
    let slider = document.querySelector("#sliderPeliculas");
    slider.innerHTML = "";
    
    let recientes = peliculasGlobales.slice(0, 10);
    recientes.forEach(p => {
        let card = document.createElement("div");
        card.className = "slider-movie-card shadow-sm";
        card.innerHTML = `
            <img src="${p.imagen}" onerror="this.src='https://via.placeholder.com/200x300/667eea/ffffff?text=🎥'" style="width:100%;height:280px;object-fit:cover;">
            <div class="p-2">
                <h6 class="mb-1">${p.titulo}</h6>
                <small class="text-muted">${p.ano}</small>
            </div>
        `;
        card.addEventListener("click", () => verDetalles(p.id));
        slider.appendChild(card);
    });
}

function scrollSlider(direction) {
    let slider = document.querySelector("#sliderPeliculas");
    const scrollAmount = 220;
    
    if(direction === 1) {
        slider.scrollLeft += scrollAmount;
    } else {
        slider.scrollLeft -= scrollAmount;
    }
}

// CRUD PELÍCULAS
function guardarPeliculas() {
    let titulo = document.querySelector("#inputTitulo").value.trim();
    if(!titulo) return alert(" Título obligatorio");

    let datos = {
        titulo,
        genero: document.querySelector("#inputGenero").value,
        director: document.querySelector("#inputDirector").value,
        ano: parseInt(document.querySelector("#inputAno").value),
        calificacion: parseFloat(document.querySelector("#inputCalificacion").value),
        descripcion: document.querySelector("#inputDescripcion").value,
        imagen: document.querySelector("#inputImagen").value
    };

    if(peliculaEnEdicion) {
        // EDITAR
        let index = peliculasGlobales.findIndex(p => p.id === peliculaEnEdicion.id);
        if(index !== -1) {
            peliculasGlobales[index] = { ...peliculaEnEdicion, ...datos };
            alert(" Película editada!");
        }
    } else {
        // AGREGAR NUEVA
        let nuevaPelicula = { id: Date.now(), ...datos, fecha: new Date() };
        peliculasGlobales.unshift(nuevaPelicula);
        alert(" Película agregada!");
    }

    localStorage.setItem("peliculas", JSON.stringify(peliculasGlobales));
    peliculaEnEdicion = null;
    cargarPeliculas();
    
    bootstrap.Modal.getInstance(document.querySelector("#modalAdd")).hide();
    document.querySelector("#formPelicula").reset();
    document.querySelector("#modalTitulo").textContent = "Agregar Película";
}

function editarPelicula(id) {
    let pelicula = peliculasGlobales.find(p => p.id === id);
    if(pelicula) {
        peliculaEnEdicion = pelicula;
        document.querySelector("#inputTitulo").value = pelicula.titulo;
        document.querySelector("#inputGenero").value = pelicula.genero;
        document.querySelector("#inputDirector").value = pelicula.director;
        document.querySelector("#inputAno").value = pelicula.ano;
        document.querySelector("#inputCalificacion").value = pelicula.calificacion;
        document.querySelector("#inputDescripcion").value = pelicula.descripcion;
        document.querySelector("#inputImagen").value = pelicula.imagen;
        document.querySelector("#modalTitulo").textContent = "Editar Película";
        
        new bootstrap.Modal(document.querySelector("#modalAdd")).show();
    }
}

function eliminarPelicula(id) {
    if(confirm("¿Eliminar esta película?")) {
        peliculasGlobales = peliculasGlobales.filter(p => p.id !== id);
        localStorage.setItem("peliculas", JSON.stringify(peliculasGlobales));
        cargarPeliculas();
        alert(" Película eliminada!");
    }
}

function verDetalles(id) {
    let pelicula = peliculasGlobales.find(p => p.id === id);
    if(pelicula) {
        document.querySelector("#detallesTitulo").textContent = pelicula.titulo;
        document.querySelector("#detallesGenero").textContent = pelicula.genero;
        document.querySelector("#detallesDirector").textContent = pelicula.director;
        document.querySelector("#detallesAno").textContent = pelicula.ano;
        document.querySelector("#detallesCalificacion").textContent = pelicula.calificacion;
        document.querySelector("#detallesDescripcion").textContent = pelicula.descripcion;
        document.querySelector("#detallesImagen").src = pelicula.imagen;
        new bootstrap.Modal(document.querySelector("#modalDetalles")).show();
    }
}

function filtrarPeliculasNombre(filtro) {
    let peliculasFiltradas = peliculasGlobales.filter(p => 
        p.titulo.toLowerCase().includes(filtro.toLowerCase())
    );
    renderizarGrid(peliculasFiltradas);
}

function filtrarPeliculas(filtro) {
    if(!filtro) {
        renderizarGrid(peliculasGlobales);
        return;
    }
    let peliculasFiltradas = peliculasGlobales.filter(p => 
        p.genero.toLowerCase().includes(filtro.toLowerCase())
    );
    renderizarGrid(peliculasFiltradas);
}

console.log(" CineFlix cargado correctamente!");
