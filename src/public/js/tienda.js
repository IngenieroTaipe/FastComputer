
// =====================
// Funciones de autenticación (auth.js)
// =====================
import { initAuth, updateUserInterface, logout, currentUser } from './auth.js';

document.addEventListener('DOMContentLoaded', async () => {
    showLoading();
    await initAuth();
    updateUserInterface();

    setupEventListeners();
    hideLoading();
});

function setupEventListeners() {
    const logoutBtn = document.getElementById('logoutBtn');
    const userInfo = document.getElementById('userInfo');

if (logoutBtn)
    logoutBtn.addEventListener('click', () => {
    showLoading();
    setTimeout(() => {
        logout();
        hideLoading();
    }, 500);
    });

  // Redirección según estado
    if (userInfo)
    userInfo.addEventListener('click', () => {
    const target = currentUser ? 'perfil.html' : 'login.html';
    showLoading();
    setTimeout(() => {
        window.location.href = target;
    }, 400);
    });
}

function showLoading() {
    document.getElementById('loadingOverlay').style.display = 'flex';
}

function hideLoading() {
    document.getElementById('loadingOverlay').style.display = 'none';
}

function showNotification(message, type = 'info') {
const notification = document.createElement('div');
notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 1rem 1.5rem;
    border-radius: 8px;
    color: white;
    font-weight: 500;
    z-index: 1001;
    transform: translateX(100%);
    transition: transform 0.3s ease;
`;
}

// =====================
// Funciones locales
// =====================

// 💡 VARIABLE CLAVE: Define el puerto de tu servidor Node.js
const SERVER_URL = 'http://localhost:3000'; 
        //const SERVER_URL = 'https://3311b9e8e567.ngrok-free.app'; 


window.aplicarFiltros = aplicarFiltros; 
window.verDetalles = verDetalles;
window.cerrarDetalles = cerrarDetalles;
window.cambiarCantidad = cambiarCantidad;
window.agregarAlCarritoDesdeDetalles = agregarAlCarritoDesdeDetalles;
window.agregarADeseosDesdeDetalles = agregarADeseosDesdeDetalles;
window.mostrarCarrito = mostrarCarrito;
window.cerrarCarrito = cerrarCarrito;
window.procesarCompra = procesarCompra;
window.mostrarDeseos = mostrarDeseos;
window.cerrarDeseos = cerrarDeseos;
window.toggleDeseo = toggleDeseo;
window.cerrarSesion = cerrarSesion;
window.cambiarCantidadCarrito = cambiarCantidadCarrito;
window.agregarAlCarrito = agregarAlCarrito;
window.vaciarCarrito = vaciarCarrito;
window.eliminarDelCarrito = eliminarDelCarrito;
window.actualizarBadgeCarrito = actualizarBadgeCarrito;
window.actualizarBadgeDeseos = actualizarBadgeDeseos;
window.mostrarNotificacion = mostrarNotificacion;
window.toggleUserMenu = toggleUserMenu;
window.cargarDatos = cargarDatos;
window.cargarCategorias = cargarCategorias;
window.cargarProductos = cargarProductos;
window.cargarCarrito = cargarCarrito;
window.cargarDeseos = cargarDeseos;
window.mostrarCargando = mostrarCargando;
window.mostrarError = mostrarError;
window.mostrarProductos = mostrarProductos;
window.mostrarCarritoContenido = mostrarCarritoContenido;
window.mostrarDeseosContenido = mostrarDeseosContenido;
window.mostrarModalDetalles = mostrarModalDetalles;
window.debounce = debounce;
window.agregarAlCarrito = agregarAlCarrito;
window.actualizarCantidadCarrito = actualizarCantidadCarrito;
window.eliminarDelCarrito = eliminarDelCarrito;
window.actualizarBadgeCarrito = actualizarBadgeCarrito;
window.actualizarBadgeDeseos = actualizarBadgeDeseos;
window.procesarCompra = procesarCompra;
window.vaciarCarrito = vaciarCarrito;
window.cargarDeseos = cargarDeseos;
window.toggleDeseo = toggleDeseo;
window.agregarADeseos = agregarADeseos;
window.eliminarDeDeseos = eliminarDeDeseos;

window.cerrarDeseos = cerrarDeseos;
window.cargarDeseos = cargarDeseos;

window.mostrarDeseos = mostrarDeseos;
window.mostrarDeseosContenido = mostrarDeseosContenido;
window.mostrarProductos = mostrarProductos;

window.actualizarBadgeDeseos = actualizarBadgeDeseos;

// Variables globales
let userId = null;
let productos = [];
let categorias = [];
let carrito = [];
let deseos = [];
let productoActual = null;

// Inicializar
document.addEventListener('DOMContentLoaded', function() {
    // Obtener usuario de sessionStorage
    const userSession = sessionStorage.getItem('currentUser');
    
    if (userSession) {
        try {
            const userData = JSON.parse(userSession);
            userId = userData.id;
            document.getElementById('userName').textContent = userData.username;
            
            console.log('Usuario logueado:', userId); // Debug
            
            if (!userId) {
                console.error('No se encontró el ID del usuario');
                mostrarNotificacion('Error: Sesión inválida. Por favor inicia sesión nuevamente.', 'error');
                setTimeout(() => {
                    window.location.href = 'login.html';
                }, 2000);
                return;
            }
        } catch (error) {
            console.error('Error parseando datos de usuario:', error);
            mostrarNotificacion('Error de sesión. Redirigiendo al login...', 'error');
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 2000);
            return;
        }
    } else {
        // No hay sesión, redirigir al login
        console.log('No hay sesión activa');
        mostrarNotificacion('Debes iniciar sesión primero', 'error');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1500);
        return;
    }

    cargarDatos();
    configurarEventos();
});

function configurarEventos() {
    document.getElementById('searchInput').addEventListener('input', debounce(aplicarFiltros, 500));
    document.getElementById('userBtn').addEventListener('click', toggleUserMenu);
    
    // Cerrar dropdown al hacer clic fuera
    document.addEventListener('click', function(e) {
        if (!e.target.closest('.user-menu')) {
            document.getElementById('userDropdown').classList.remove('active');
        }
    });
}

function toggleUserMenu() {
    document.getElementById('userDropdown').classList.toggle('active');
}

async function cargarDatos() {
    await cargarCategorias();
    await cargarProductos();
    await cargarCarrito();
    await cargarDeseos();
}

async function cargarCategorias() {
    try {
        const response = await fetch(`${SERVER_URL}/api/categorias`);
        const data = await response.json();
        
        if (data.success) {
            categorias = data.categorias;
            const select = document.getElementById('categoriaFilter');
            select.innerHTML = '<option value="todos">Todas las categorías</option>';
            categorias.forEach(cat => {
                select.innerHTML += `<option value="${cat.id_categoria}">${cat.nombre_categoria}</option>`;
            });
        }
    } catch (error) {
        console.error('Error cargando categorías:', error);
    }
}

async function cargarProductos() {
    try {
        mostrarCargando();
        const response = await fetch(`${SERVER_URL}/api/productos`);
        const data = await response.json();
        
        if (data.success) {
            productos = data.productos;
            mostrarProductos(productos);
        }
    } catch (error) {
        console.error('Error cargando productos:', error);
        mostrarError('Error al cargar productos');
    }
}

function mostrarCargando() {
    const grid = document.getElementById('productosGrid');
    grid.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i><p>Cargando productos...</p></div>';
}

function mostrarProductos(productos) {
    const grid = document.getElementById('productosGrid');
    const count = document.getElementById('productosCount');
    
    count.textContent = `${productos.length} productos encontrados`;
    
    if (productos.length === 0) {
        grid.innerHTML = '<div class="loading"><i class="fas fa-box-open"></i><p>No se encontraron productos</p></div>';
        return;
    }
    
    grid.innerHTML = productos.map(p => {
        const enDeseos = deseos.some(d => d.id_producto === p.id_producto);
        return `
        <div class="producto-card">
            <button class="btn-deseo ${enDeseos ? 'active' : ''}" onclick="toggleDeseo(${p.id_producto}, event)">
                <i class="fas fa-heart"></i>
            </button>
            <div class="producto-imagen" onclick="verDetalles(${p.id_producto})">
                ${p.imagen_producto ? 
                    `<img src="${p.imagen_producto}" alt="${p.nombre_producto}" onerror="this.parentElement.innerHTML='<i class=\\'fas fa-image\\'></i>'">` :
                    '<i class="fas fa-image"></i>'
                }
            </div>
            <div class="producto-info">
                ${p.nombre_categoria ? `<span class="producto-categoria">${p.nombre_categoria}</span>` : ''}
                <h3 class="producto-nombre" onclick="verDetalles(${p.id_producto})">${p.nombre_producto}</h3>
                <p class="producto-descripcion">${p.descripcion_producto || 'Sin descripción'}</p>
                <div class="producto-footer">
                    <span class="producto-precio">S/. ${parseFloat(p.precio_producto).toFixed(2)}</span>
                    <span class="producto-stock ${p.stock_producto < 10 ? 'bajo' : ''}">
                        <i class="fas fa-cubes"></i> ${p.stock_producto} disponibles
                    </span>
                </div>
                <button class="btn-add-to-cart" onclick="agregarAlCarrito(${p.id_producto}, 1)">
                    <i class="fas fa-cart-plus"></i>
                    Agregar al Carrito
                </button>
            </div>
        </div>
    `;
    }).join('');
}

async function aplicarFiltros() {
    const categoria = document.getElementById('categoriaFilter').value;
    const search = document.getElementById('searchInput').value;
    const ordenar = document.getElementById('ordenarFilter').value;
    
    let url = `${SERVER_URL}/api/productos?`;
    if (categoria !== 'todos') url += `categoria=${categoria}&`;
    if (search) url += `search=${encodeURIComponent(search)}&`;
    if (ordenar) url += `ordenar=${ordenar}`;
    
    try {
        mostrarCargando();
        const response = await fetch(url);
        const data = await response.json();
        
        if (data.success) {
            productos = data.productos;
            mostrarProductos(productos);
        }
    } catch (error) {
        console.error('Error aplicando filtros:', error);
    }
}

// CARRITO
async function cargarCarrito() {
    try {
        console.log('Cargando carrito para usuario:', userId); // Debug
        
        const response = await fetch(`${SERVER_URL}/api/carrito/${userId}`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.success) {
            carrito = data.carrito;
            actualizarBadgeCarrito();
            console.log('Carrito cargado:', carrito.length, 'items'); // Debug
        } else {
            console.error('Error en respuesta del carrito:', data.message);
        }
    } catch (error) {
        console.error('Error cargando carrito:', error);
        // No mostrar notificación para no molestar al usuario
    }
}

async function agregarAlCarrito(productoId, cantidad = 1) {
    try {
        const response = await fetch(`${SERVER_URL}/api/carrito`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId, productoId, cantidad })
        });
        
        const data = await response.json();
        
        if (data.success) {
            mostrarNotificacion('Producto agregado al carrito');
            await cargarCarrito();
        } else {
            mostrarNotificacion(data.message, 'error');
        }
    } catch (error) {
        console.error('Error agregando al carrito:', error);
        mostrarNotificacion('Error al agregar al carrito', 'error');
    }
}

async function actualizarCantidadCarrito(productoId, cantidad) {
    try {
        const response = await fetch(`${SERVER_URL}/api/carrito/${userId}/${productoId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ cantidad })
        });
        
        const data = await response.json();
        
        if (data.success) {
            await cargarCarrito();
            await mostrarCarritoContenido();
        } else {
            mostrarNotificacion(data.message, 'error');
        }
    } catch (error) {
        console.error('Error actualizando carrito:', error);
    }
}

async function eliminarDelCarrito(productoId) {
    try {
        const response = await fetch(`${SERVER_URL}/api/carrito/${userId}/${productoId}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (data.success) {
            mostrarNotificacion('Producto eliminado del carrito');
            await cargarCarrito();
            await mostrarCarritoContenido();
        }
    } catch (error) {
        console.error('Error eliminando del carrito:', error);
    }
}

function actualizarBadgeCarrito() {
    document.getElementById('carritoCount').textContent = carrito.length;
}

async function mostrarCarrito() {
    await mostrarCarritoContenido();
    document.getElementById('modalCarrito').classList.add('active');
}

async function mostrarCarritoContenido() {
    const body = document.getElementById('carritoBody');
    
    // Recargar carrito actualizado
    await cargarCarrito();
    
    if (carrito.length === 0) {
        body.innerHTML = '<div class="carrito-vacio"><i class="fas fa-shopping-cart"></i><p>Tu carrito está vacío</p></div>';
        document.getElementById('totalAmount').textContent = 'S/. 0.00';
        return;
    }
    
    let total = 0;
    let cantidadTotal = 0;
    
    body.innerHTML = carrito.map(item => {
        const subtotal = parseFloat(item.subtotal);
        total += subtotal;
        cantidadTotal += item.cantidad;
        
        return `
        <div class="carrito-item" id="carrito-item-${item.id_producto}">
            <div class="carrito-item-img">
                ${item.imagen_producto ? 
                    `<img src="${item.imagen_producto}" alt="${item.nombre_producto}">` :
                    '<i class="fas fa-image"></i>'
                }
            </div>
            <div class="carrito-item-info">
                <div class="carrito-item-nombre">${item.nombre_producto}</div>
                <div class="carrito-item-precio">S/. ${parseFloat(item.precio_producto).toFixed(2)} c/u</div>
                <div class="carrito-item-cantidad">
                    <button onclick="cambiarCantidadCarrito(${item.id_producto}, ${item.cantidad - 1}, ${item.stock_producto})" 
                            ${item.cantidad <= 1 ? 'disabled' : ''}>
                        <i class="fas fa-minus"></i>
                    </button>
                    <input type="number" value="${item.cantidad}" min="1" max="${item.stock_producto}" 
                           id="cantidad-${item.id_producto}" readonly>
                    <button onclick="cambiarCantidadCarrito(${item.id_producto}, ${item.cantidad + 1}, ${item.stock_producto})"
                            ${item.cantidad >= item.stock_producto ? 'disabled' : ''}>
                        <i class="fas fa-plus"></i>
                    </button>
                    <span class="stock-disponible-carrito">Stock: ${item.stock_producto}</span>
                </div>
                <div class="carrito-item-subtotal">
                    <span>Subtotal: </span>
                    <strong id="subtotal-${item.id_producto}">S/. ${subtotal.toFixed(2)}</strong>
                </div>
                <button class="btn-eliminar" onclick="eliminarDelCarrito(${item.id_producto})">
                    <i class="fas fa-trash"></i> Eliminar
                </button>
            </div>
        </div>
    `;
    }).join('');
    
    // Actualizar total
    document.getElementById('totalAmount').textContent = `S/. ${total.toFixed(2)}`;
    
    // Actualizar badge del header
    actualizarBadgeCarrito();
}

async function cambiarCantidadCarrito(productoId, nuevaCantidad, stockDisponible) {
    // Validaciones
    if (nuevaCantidad < 1) {
        mostrarNotificacion('La cantidad mínima es 1', 'error');
        return;
    }
    
    if (nuevaCantidad > stockDisponible) {
        mostrarNotificacion(`Solo hay ${stockDisponible} unidades disponibles`, 'error');
        return;
    }
    
    // Actualizar en el servidor
    await actualizarCantidadCarrito(productoId, nuevaCantidad);
}

function cerrarCarrito() {
    document.getElementById('modalCarrito').classList.remove('active');
}

async function procesarCompra() {
    if (carrito.length === 0) {
        mostrarNotificacion('El carrito está vacío', 'error');
        return;
    }
    
    // Redirigir a página de checkout
    window.location.href = 'checkout.html';
}

async function vaciarCarrito() {
    if (carrito.length === 0) {
        mostrarNotificacion('El carrito ya está vacío', 'error');
        return;
    }
    
    const confirmacion = confirm('¿Estás seguro de que deseas vaciar todo el carrito?');
    
    if (!confirmacion) return;
    
    try {
        const response = await fetch(`${SERVER_URL}/api/carrito/${userId}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (data.success) {
            mostrarNotificacion('Carrito vaciado exitosamente');
            await cargarCarrito();
            await mostrarCarritoContenido();
        } else {
            mostrarNotificacion(data.message, 'error');
        }
    } catch (error) {
        console.error('Error vaciando carrito:', error);
        mostrarNotificacion('Error al vaciar el carrito', 'error');
    }
}

// LISTA DE DESEOS
async function cargarDeseos() {
    try {
        console.log('Cargando deseos para usuario:', userId); // Debug
        
        const response = await fetch(`${SERVER_URL}/api/lista-deseos/${userId}`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.success) {
            deseos = data.deseos;
            actualizarBadgeDeseos();
            console.log('Deseos cargados:', deseos.length, 'items'); // Debug
            
            // Actualizar vista si está abierta
            if (document.getElementById('modalDeseos').classList.contains('active')) {
                await mostrarDeseosContenido();
            }
            // Actualizar productos mostrados
            if (productos.length > 0) {
                mostrarProductos(productos);
            }
        } else {
            console.error('Error en respuesta de deseos:', data.message);
        }
    } catch (error) {
        console.error('Error cargando deseos:', error);
        // No mostrar notificación para no molestar al usuario
    }
}

async function toggleDeseo(productoId, event) {
    event.stopPropagation();
    
    const enDeseos = deseos.some(d => d.id_producto === productoId);
    
    if (enDeseos) {
        await eliminarDeDeseos(productoId);
    } else {
        await agregarADeseos(productoId);
    }
}

async function agregarADeseos(productoId) {
    try {
        const response = await fetch(`${SERVER_URL}/api/lista-deseos`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId, productoId })
        });
        
        const data = await response.json();
        
        if (data.success) {
            mostrarNotificacion('Agregado a lista de deseos');
            await cargarDeseos();
        } else {
            mostrarNotificacion(data.message, 'error');
        }
    } catch (error) {
        console.error('Error agregando a deseos:', error);
    }
}

// TIENDA.JS - FUNCIÓN DE DESEOS CORREGIDA

async function eliminarDeDeseos(productoId) {
    try {
        const response = await fetch(`${SERVER_URL}/api/lista-deseos/${userId}/${productoId}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (data.success) {
            mostrarNotificacion('Eliminado de lista de deseos');
            await cargarDeseos(); // 1. Actualiza la variable global 'deseos'
            
            // 2. Vuelve a dibujar el contenido del modal de deseos (si está abierto)
            //    Esto es equivalente a 'mostrarCarritoContenido()'
            if (document.getElementById('modalDeseos').classList.contains('active')) {
                await mostrarDeseosContenido(); 
            }
            
            // 3. 🖼️ RE-RENDERIZA la cuadrícula principal.
            //    Esto hace que los corazones en las tarjetas de producto cambien de estado.
            mostrarProductos(productos); 
        }
    } catch (error) {
        console.error('Error eliminando de deseos:', error);
    }
}


function actualizarBadgeDeseos() {
    document.getElementById('deseosCount').textContent = deseos.length;
}

async function mostrarDeseos() {
    await mostrarDeseosContenido();
    document.getElementById('modalDeseos').classList.add('active');
}

async function mostrarDeseosContenido() {
    const body = document.getElementById('deseosBody');
    
    await cargarDeseos();
    
    if (deseos.length === 0) {
        body.innerHTML = '<div class="deseos-vacio"><i class="fas fa-heart"></i><p>No tienes productos en tu lista de deseos</p></div>';
        return;
    }
    
    body.innerHTML = deseos.map(item => `
        <div class="deseo-item">
            <div class="deseo-item-img">
                ${item.imagen_producto ? 
                    `<img src="${item.imagen_producto}" alt="${item.nombre_producto}">` :
                    '<i class="fas fa-image"></i>'
                }
            </div>
            <div class="deseo-item-info">
                <div class="deseo-item-nombre">${item.nombre_producto}</div>
                <div class="deseo-item-precio">S/. ${parseFloat(item.precio_producto).toFixed(2)}</div>
                <div class="deseo-actions">
                    <button class="btn-deseo-cart" onclick="agregarAlCarrito(${item.id_producto}, 1)">
                        <i class="fas fa-cart-plus"></i> Agregar
                    </button>
                    <button class="btn-deseo-remove" onclick="eliminarDeDeseos(${item.id_producto})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

function cerrarDeseos() {
    document.getElementById('modalDeseos').classList.remove('active');
}

// DETALLES DEL PRODUCTO
async function verDetalles(productoId) {
    // Redirigir a la página de detalles
    window.location.href = `producto-detalle.html?id=${productoId}`;
}

function mostrarModalDetalles(producto) {
    document.getElementById('detallesNombre').textContent = producto.nombre_producto;
    document.getElementById('detallesCategoria').textContent = producto.nombre_categoria || 'Sin categoría';
    document.getElementById('detallesDescripcion').textContent = producto.descripcion_producto || 'Sin descripción disponible';
    document.getElementById('detallesPrecio').textContent = `S/. ${parseFloat(producto.precio_producto).toFixed(2)}`;
    document.getElementById('detallesStock').textContent = `${producto.stock_producto} disponibles`;
    document.getElementById('cantidadProducto').value = 1;
    document.getElementById('cantidadProducto').max = producto.stock_producto;
    
    const imgElement = document.getElementById('detallesImagen');
    if (producto.imagen_producto) {
        imgElement.src = producto.imagen_producto;
        imgElement.onerror = function() {
            this.parentElement.innerHTML = '<i class="fas fa-image" style="font-size: 5rem; color: rgba(255,255,255,0.3)"></i>';
        };
    } else {
        imgElement.parentElement.innerHTML = '<i class="fas fa-image" style="font-size: 5rem; color: rgba(255,255,255,0.3)"></i>';
    }
    
    // Verificar si está en deseos
    const enDeseos = deseos.some(d => d.id_producto === producto.id_producto);
    const btnDeseos = document.querySelector('.btn-add-deseos');
    if (enDeseos) {
        btnDeseos.classList.add('active');
    } else {
        btnDeseos.classList.remove('active');
    }
    
    document.getElementById('modalDetalles').classList.add('active');
}

function cambiarCantidad(delta) {
    const input = document.getElementById('cantidadProducto');
    const nuevaCantidad = parseInt(input.value) + delta;
    const max = parseInt(input.max);
    
    if (nuevaCantidad >= 1 && nuevaCantidad <= max) {
        input.value = nuevaCantidad;
    }
}

function agregarAlCarritoDesdeDetalles() {
    if (!productoActual) return;
    
    const cantidad = parseInt(document.getElementById('cantidadProducto').value);
    agregarAlCarrito(productoActual.id_producto, cantidad);
    cerrarDetalles();
}

function agregarADeseosDesdeDetalles() {
    if (!productoActual) return;
    
    const enDeseos = deseos.some(d => d.id_producto === productoActual.id_producto);
    
    if (enDeseos) {
        eliminarDeDeseos(productoActual.id_producto);
    } else {
        agregarADeseos(productoActual.id_producto);
    }
}

function cerrarDetalles() {
    document.getElementById('modalDetalles').classList.remove('active');
    productoActual = null;
}

// UTILIDADES
function mostrarNotificacion(mensaje, tipo = 'success') {
    const notification = document.getElementById('notification');
    const icon = notification.querySelector('i');
    const text = notification.querySelector('#notificationText');
    
    text.textContent = mensaje;
    
    if (tipo === 'error') {
        notification.classList.add('error');
        icon.className = 'fas fa-exclamation-circle';
    } else {
        notification.classList.remove('error');
        icon.className = 'fas fa-check-circle';
    }
    
    notification.classList.add('show');
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

function mostrarError(mensaje) {
    const grid = document.getElementById('productosGrid');
    grid.innerHTML = `
        <div class="loading">
            <i class="fas fa-exclamation-triangle"></i>
            <p>${mensaje}</p>
        </div>
    `;
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function cerrarSesion() {
    sessionStorage.removeItem('currentUser');
    window.location.href = 'login.html';
}

// Cerrar modales al hacer clic fuera
document.addEventListener('click', function(e) {
    const modals = ['modalCarrito', 'modalDeseos', 'modalDetalles'];
    modals.forEach(modalId => {
        const modal = document.getElementById(modalId);
        if (e.target === modal) {
            modal.classList.remove('active');
        }
    });
});

// Atajos de teclado
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.classList.remove('active');
        });
    }
});