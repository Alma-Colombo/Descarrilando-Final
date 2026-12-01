import { auth, provider } from "./firebase-config.js";
import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
} from "https://www.gstatic.com/firebasejs/10.13.2/firebase-auth.js";

const usuarioElemento = document.getElementById("usuario");
const botonLogin = document.getElementById("btnLogin");
const botonLogout = document.getElementById("btnLogout");
const mensajeError = document.getElementById("usuario");

const actualizarContadorCarrito = () => {
  const carrito = JSON.parse(localStorage.getItem("carrito") || "[]");
  const total = carrito.reduce((suma, item) => suma + Number(item.cantidad || 0), 0);
  const contador = document.getElementById("contadorcarrito");
  if (contador) {
    contador.textContent = total;
    contador.style.display = total > 0 ? "flex" : "none";
  }
};

const mostrarError = (error) => {
  const mensajes = {
    "auth/popup-blocked": "El navegador bloqueó la ventana. Reintentando con la página completa...",
    "auth/unauthorized-domain": "Este sitio no está autorizado en Firebase. Agregá el dominio actual en la consola de Firebase.",
    "auth/operation-not-supported-in-this-environment": "Este navegador no admite inicio con ventana emergente. Reintentando...",
    "auth/popup-closed-by-user": "Cerraste la ventana de inicio de sesión.",
    "auth/network-request-failed": "No hay conexión. Revisá tu internet y probá nuevamente.",
  };

  if (mensajeError) {
    mensajeError.textContent = mensajes[error.code] || "No se pudo iniciar sesión. Intentá nuevamente.";
  }
  console.error("Error de autenticación:", error);
};

const actualizarUsuario = (user) => {
  if (!usuarioElemento) return;

  if (user) {
    usuarioElemento.textContent = `Usuario: ${user.displayName || user.email}`;
    if (botonLogout) botonLogout.style.display = "block";
    if (botonLogin) botonLogin.style.display = "none";
    const enlaceIngresar = document.querySelector(".login-link");
    if (enlaceIngresar) enlaceIngresar.textContent = "Mi cuenta";
  } else {
    usuarioElemento.textContent = "No has iniciado sesión";
    if (botonLogout) botonLogout.style.display = "none";
    if (botonLogin) botonLogin.style.display = "block";
    const enlaceIngresar = document.querySelector(".login-link");
    if (enlaceIngresar) enlaceIngresar.textContent = "Ingresar";
  }
};

if (botonLogin) {
  botonLogin.addEventListener("click", async () => {
    botonLogin.disabled = true;
    botonLogin.textContent = "Conectando...";
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      if (["auth/popup-blocked", "auth/operation-not-supported-in-this-environment"].includes(error.code)) {
        mostrarError(error);
        await signInWithRedirect(auth, provider);
        return;
      }
      mostrarError(error);
    } finally {
      botonLogin.disabled = false;
      botonLogin.textContent = "Ingresar con Google";
    }
  });
}

if (botonLogout) {
  botonLogout.addEventListener("click", async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
      alert("No se pudo cerrar la sesión.");
    }
  });
}

getRedirectResult(auth).then((resultado) => {
  if (resultado?.user) {
    actualizarUsuario(resultado.user);
  }
}).catch(mostrarError);

onAuthStateChanged(auth, (user) => {
  actualizarUsuario(user);
});

actualizarContadorCarrito();
