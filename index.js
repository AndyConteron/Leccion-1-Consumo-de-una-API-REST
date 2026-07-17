"use strict";
const BASE_URL = "https://jsonplaceholder.typicode.com";
const POSTS_URL = `${BASE_URL}/posts`;
const contenedorPosts = document.getElementById("contenedorPosts");
const toastEl = document.getElementById("toast");
// ---------- utilidades de UI ----------
let temporizadorToast;
function mostrarAviso(mensaje, tipo = "ok") {
    toastEl.textContent = mensaje;
    toastEl.className = `toast visible ${tipo}`;
    if (temporizadorToast)
        clearTimeout(temporizadorToast);
    temporizadorToast = setTimeout(() => {
        toastEl.className = "toast";
    }, 3000);
}
function crearTarjetaPost(post) {
    const div = document.createElement("div");
    div.className = "post-card";
    div.innerHTML = `
    <p class="meta">ID: ${post.id ?? ""} · userId: ${post.userId}</p>
    <p class="titulo">${post.title ?? ""}</p>
    <p class="contenido">${post.body ?? ""}</p>
  `;
    return div;
}
function mostrarPosts(posts) {
    contenedorPosts.innerHTML = "";
    const lista = Array.isArray(posts) ? posts : [posts];
    for (const post of lista) {
        contenedorPosts.appendChild(crearTarjetaPost(post));
    }
}
// ---------- manejo de errores de red / HTTP ----------
async function manejarRespuesta(respuesta, mensajeError) {
    if (!respuesta.ok) {
        throw new Error(`${mensajeError} (HTTP ${respuesta.status})`);
    }
    return respuesta.json();
}
async function ejecutarOperacion(operacion, mensajeExito) {
    try {
        const resultado = await operacion();
        if (mensajeExito)
            mostrarAviso(mensajeExito, "ok");
        return resultado;
    }
    catch (error) {
        const mensaje = error instanceof Error ? error.message : "Error desconocido.";
        mostrarAviso(`Error: ${mensaje}`, "err");
        return null;
    }
}
// ---------- operaciones sobre /posts ----------
// 1. Obtener todas las publicaciones (GET)
async function obtenerPublicaciones() {
    const respuesta = await fetch(POSTS_URL);
    return manejarRespuesta(respuesta, "No se pudieron obtener las publicaciones.");
}
// 2. Consultar una publicación por ID (GET /posts/:id)
async function obtenerPublicacionPorId(id) {
    const respuesta = await fetch(`${POSTS_URL}/${id}`);
    return manejarRespuesta(respuesta, `No se encontró la publicación con ID ${id}.`);
}
// 3. Filtrar publicaciones por userId (GET /posts?userId=X)
async function obtenerPublicacionesPorUsuario(userId) {
    const respuesta = await fetch(`${POSTS_URL}?userId=${userId}`);
    return manejarRespuesta(respuesta, `No se pudieron filtrar publicaciones del usuario ${userId}.`);
}
// 4. Crear una nueva publicación (POST)
async function crearPublicacion(nuevaPublicacion) {
    const respuesta = await fetch(POSTS_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nuevaPublicacion)
    });
    return manejarRespuesta(respuesta, "No se pudo crear la publicación.");
}
// 5. Actualizar el título de una publicación (PATCH)
async function actualizarTituloPublicacion(id, nuevoTitulo) {
    const respuesta = await fetch(`${POSTS_URL}/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: nuevoTitulo })
    });
    return manejarRespuesta(respuesta, `No se pudo actualizar la publicación con ID ${id}.`);
}
// 6. Eliminar (simulado) una publicación (DELETE)
async function eliminarPublicacion(id) {
    const respuesta = await fetch(`${POSTS_URL}/${id}`, { method: "DELETE" });
    if (!respuesta.ok) {
        throw new Error(`No se pudo eliminar la publicación con ID ${id}. (HTTP ${respuesta.status})`);
    }
}
// ---------- eventos de la interfaz ----------
function obtenerValor(id) {
    return document.getElementById(id).value;
}
document.getElementById("btnListar").addEventListener("click", async () => {
    const posts = await ejecutarOperacion(obtenerPublicaciones, "Publicaciones obtenidas correctamente.");
    if (posts)
        mostrarPosts(posts);
});
document.getElementById("btnFiltrar").addEventListener("click", async () => {
    const userId = obtenerValor("inputUserId");
    if (!userId) {
        mostrarAviso("Ingresa un userId para filtrar.", "err");
        return;
    }
    const posts = await ejecutarOperacion(() => obtenerPublicacionesPorUsuario(userId), `Publicaciones del usuario ${userId} obtenidas.`);
    if (posts)
        mostrarPosts(posts);
});
document.getElementById("btnConsultar").addEventListener("click", async () => {
    const id = obtenerValor("inputConsultaId");
    if (!id) {
        mostrarAviso("Ingresa un ID para consultar.", "err");
        return;
    }
    const post = await ejecutarOperacion(() => obtenerPublicacionPorId(id), `Publicación ${id} obtenida.`);
    if (post)
        mostrarPosts(post);
});
document.getElementById("btnCrear").addEventListener("click", async () => {
    const nuevaPublicacion = {
        userId: Number(obtenerValor("crearUserId")) || 1,
        title: obtenerValor("crearTitulo"),
        body: obtenerValor("crearBody")
    };
    if (!nuevaPublicacion.title || !nuevaPublicacion.body) {
        mostrarAviso("Completa title y body antes de crear.", "err");
        return;
    }
    const creada = await ejecutarOperacion(() => crearPublicacion(nuevaPublicacion), "Publicación creada (simulada por JSONPlaceholder).");
    if (creada)
        mostrarPosts(creada);
});
document.getElementById("btnActualizar").addEventListener("click", async () => {
    const id = obtenerValor("actualizarId");
    const nuevoTitulo = obtenerValor("actualizarTitulo");
    if (!id || !nuevoTitulo) {
        mostrarAviso("Ingresa ID y nuevo título para actualizar.", "err");
        return;
    }
    const actualizada = await ejecutarOperacion(() => actualizarTituloPublicacion(id, nuevoTitulo), `Título de la publicación ${id} actualizado (simulado).`);
    if (actualizada)
        mostrarPosts(actualizada);
});
document.getElementById("btnEliminar").addEventListener("click", async () => {
    const id = obtenerValor("eliminarId");
    if (!id) {
        mostrarAviso("Ingresa un ID para eliminar.", "err");
        return;
    }
    await ejecutarOperacion(() => eliminarPublicacion(id), `Publicación ${id} eliminada (simulado, no se borra en el servidor).`);
});
// carga inicial: primeras publicaciones
ejecutarOperacion(obtenerPublicaciones, "Publicaciones cargadas al iniciar.").then((posts) => {
    if (posts)
        mostrarPosts(posts.slice(0, 10));
});
