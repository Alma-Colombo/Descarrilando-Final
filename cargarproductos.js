import { db } from "./firebase-config.js";
import { collection, getDocs } from "https://www.gstatic.com/firebasejs/10.13.2/firebase-firestore.js";

let productos = [];

const actualizarContador = () => {
    const carrito = JSON.parse(localStorage.getItem("carrito") || "[]");
    const total = carrito.reduce((suma, item) => suma + Number(item.cantidad || 0), 0);
    const contador = document.getElementById("contadorcarrito");
    if (contador) {
        contador.textContent = total;
        contador.style.display = total > 0 ? "flex" : "none";
    }
};

const cargar = async () => {
    const contenedor = document.getElementById("boxproductos");
    if (!contenedor) return;

    contenedor.innerHTML = "<p>Cargando productos...</p>";

    try {
        const snapshot = await getDocs(collection(db, "productos"));
        productos = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
        contenedor.innerHTML = "";

        if (!productos.length) {
            contenedor.innerHTML = "<p>No hay productos disponibles.</p>";
            return;
        }

        for (let producto of productos) {
        let parrafo = document.createElement("div")
        parrafo.id= "boxproducto"
        parrafo.innerHTML=`<h2 id="nombre">${producto.nombre || "Producto"}</h2>
                        <img src="${producto.imagen || ""}" alt="${producto.nombre || "Producto"}" width="200">
                        <p id="detalle">${producto.descripcion || ""}</p>
                        <h3 id="precio">$ ${Number(producto.precio || 0)}</h3>
                        <p id="stock">Stock: ${producto.stock || 0}</p>
                        <button class="btndetalle">Ver detalle</button>`
        parrafo.querySelector(".btndetalle").addEventListener("click", () => {
            verdetalle(producto.id);
        });

        contenedor.appendChild(parrafo)
        }
    } catch (error) {
        console.error("No se pudieron cargar los productos:", error);
        contenedor.innerHTML = "<p>No se pudieron cargar los productos. Intentá nuevamente.</p>";
    }
}

actualizarContador();
cargar();

const verdetalle = (idproducto) => {
  const buscarProducto = productos.find(producto => producto.id === idproducto);
  let productojson = JSON.stringify(buscarProducto)
  localStorage.setItem("producto", productojson)
  window.location.href ="detalle.html"
}

