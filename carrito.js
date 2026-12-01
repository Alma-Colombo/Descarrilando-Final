const getCarrito = () => JSON.parse(localStorage.getItem("carrito") || "[]");
const guardarCarrito = (carrito) => localStorage.setItem("carrito", JSON.stringify(carrito));

const updateCartCounter = () => {
  const carrito = getCarrito();
  const totalProductos = carrito.reduce((total, producto) => total + Number(producto.cantidad || 0), 0);
  const contador = document.getElementById("contadorcarrito");

  if (!contador) return;

  contador.textContent = totalProductos;
  contador.style.display = totalProductos > 0 ? "flex" : "none";
};

const renderCarrito = () => {
  const carrito = getCarrito();
  const lista = document.getElementById("lista");
  const totalapagar = document.getElementById("totalapagar");

  if (!lista || !totalapagar) return;

  lista.innerHTML = "";

  if (!carrito.length) {
    lista.innerHTML = '<tr><td colspan="5">Tu carrito está vacío.</td></tr>';
    totalapagar.textContent = "Precio total = $ 0";
    document.getElementById("finalizarcompra").disabled = true;
    updateCartCounter();
    return;
  }

  let total = 0;
  document.getElementById("finalizarcompra").disabled = false;

  carrito.forEach((producto) => {
    const fila = document.createElement("tr");
    fila.id = `producto-${producto.id}`;
    const cantidad = Number(producto.cantidad || 1);
    const precio = Number(producto.precio || 0);
    total += precio;

    fila.innerHTML = `
      <td><img src="${producto.imagen}" alt="${producto.nombre}"></td>
      <td>
        <div class="cart-quantity">
          <button type="button" class="btn-cantidad" data-accion="restar" data-id="${producto.id}" aria-label="Restar cantidad">-</button>
          <span>${cantidad}</span>
          <button type="button" class="btn-cantidad" data-accion="sumar" data-id="${producto.id}" aria-label="Sumar cantidad">+</button>
        </div>
      </td>
      <td>${producto.nombre}</td>
      <td>$ ${precio}</td>
      <td><button type="button" class="btn-eliminar" data-id="${producto.id}">Eliminar</button></td>
    `;

    lista.appendChild(fila);
  });

  totalapagar.textContent = `Precio total = $ ${total}`;
  updateCartCounter();
};

const eliminarProducto = (idProducto) => {
  const carrito = getCarrito().filter((producto) => producto.id !== idProducto);
  guardarCarrito(carrito);
  renderCarrito();
};

const cambiarCantidad = (idProducto, accion) => {
  const carrito = getCarrito();
  const producto = carrito.find((item) => item.id === idProducto);
  if (!producto) return;

  const cantidadActual = Number(producto.cantidad || 1);
  const stock = Number(producto.stock || 0);
  const precioUnitario = Number(producto.precioUnitario || (producto.precio / cantidadActual));

  if (accion === "sumar") {
    if (stock && cantidadActual >= stock) {
      alert("Stock máximo alcanzado");
      return;
    }
    producto.cantidad = cantidadActual + 1;
  } else {
    producto.cantidad = cantidadActual - 1;
  }

  if (producto.cantidad <= 0) {
    eliminarProducto(idProducto);
    return;
  }

  producto.precioUnitario = precioUnitario;
  producto.precio = precioUnitario * producto.cantidad;
  guardarCarrito(carrito);
  renderCarrito();
};

const finalpago = () => {
  const carrito = getCarrito();
  const total = carrito.reduce((suma, producto) => suma + Number(producto.precio || 0), 0);

  alert(`¡Gracias por su compra! Total a pagar: $${total}`);
  localStorage.removeItem("carrito");
  renderCarrito();
};

const lista = document.getElementById("lista");
if (lista) {
  lista.addEventListener("click", (event) => {
    const boton = event.target.closest(".btn-eliminar");
    if (boton) {
      eliminarProducto(boton.dataset.id);
      return;
    }

    const botonCantidad = event.target.closest(".btn-cantidad");
    if (botonCantidad) {
      cambiarCantidad(botonCantidad.dataset.id, botonCantidad.dataset.accion);
    }
  });
}

const boton = document.getElementById("finalizarcompra");
if (boton) {
  boton.addEventListener("click", finalpago);
}

renderCarrito();
