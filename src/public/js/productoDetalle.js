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

window.cargarProducto = cargarProducto;
window.cambiarCantidad = cambiarCantidad;
window.agregarAlCarrito = agregarAlCarrito;
window.comprarAhora = comprarAhora;
window.irAProducto = irAProducto;
window.toggleDeseo = toggleDeseo;


// Variables globales
let userId = null;
let productoActual = null;
let categoriaActual = null;

// Inicializar
document.addEventListener('DOMContentLoaded', function() {
    // Obtener usuario
    const userSession = sessionStorage.getItem('currentUser');
    if (userSession) {
        const userData = JSON.parse(userSession);
        userId = userData.id;
    } else {
        userId = 1; // ID por defecto para pruebas
    }

    // Obtener ID del producto de la URL
    const urlParams = new URLSearchParams(window.location.search);
    const productoId = urlParams.get('id');

    if (productoId) {
        cargarProducto(productoId);
    } else {
        mostrarError('No se especificó un producto');
    }

    configurarEventos();
    cargarContadores();
});

function configurarEventos() {
    // Tabs
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const tabId = this.dataset.tab;
            cambiarTab(tabId);
        });
    });

    // Botón de deseos
    document.getElementById('btnDeseoFloating').addEventListener('click', toggleDeseo);
}

function cambiarTab(tabId) {
    // Desactivar todos
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));

    // Activar seleccionado
    document.querySelector(`[data-tab="${tabId}"]`).classList.add('active');
    document.getElementById(`tab-${tabId}`).classList.add('active');
}

async function cargarProducto(productoId) {
    try {
        const response = await fetch(`${SERVER_URL}/api/productos/${productoId}`);
        const data = await response.json();

        if (data.success) {
            productoActual = data.producto;
            categoriaActual = data.producto.id_categoria;
            mostrarProducto(data.producto);
            await cargarProductosRelacionados();
            await verificarDeseo();
        } else {
            mostrarError('Producto no encontrado');
        }
    } catch (error) {
        console.error('Error cargando producto:', error);
        mostrarError('Error al cargar el producto');
    }
}

function mostrarProducto(producto) {
    // Ocultar loading
    document.getElementById('loadingState').style.display = 'none';
    document.getElementById('productoDetalle').style.display = 'block';

    // Actualizar título de la página
    document.title = `${producto.nombre_producto} - Business Shop`;

    // Breadcrumb
    document.getElementById('breadcrumbCategoria').textContent = producto.nombre_categoria || 'Sin categoría';
    document.getElementById('breadcrumbProducto').textContent = producto.nombre_producto;

    // Imagen principal
    const imgPrincipal = document.getElementById('imagenPrincipal');
    if (producto.imagen_producto) {
        imgPrincipal.src = producto.imagen_producto;
        imgPrincipal.alt = producto.nombre_producto;
        imgPrincipal.onerror = function() {
            this.parentElement.innerHTML = '<i class="fas fa-image" style="font-size: 5rem; color: rgba(255,255,255,0.3)"></i>';
        };
    } else {
        imgPrincipal.parentElement.innerHTML = '<i class="fas fa-image" style="font-size: 5rem; color: rgba(255,255,255,0.3)"></i>';
    }

    // Información básica
    document.getElementById('productoCategoria').textContent = producto.nombre_categoria || 'Sin categoría';
    document.getElementById('productoTitulo').textContent = producto.nombre_producto;
    document.getElementById('precioActual').textContent = `S/. ${parseFloat(producto.precio_producto).toFixed(2)}`;
    document.getElementById('codigoProducto').textContent = producto.codigo_producto || 'N/A';

    // Stock
    const stockInfo = document.getElementById('stockInfo');
    const stockCantidad = document.getElementById('stockCantidad');
    stockCantidad.textContent = producto.stock_producto;
    
    if (producto.stock_producto < 10) {
        stockInfo.classList.add('bajo');
        stockInfo.innerHTML = `<i class="fas fa-exclamation-triangle"></i><span><strong>${producto.stock_producto}</strong> unidades disponibles - ¡Stock bajo!</span>`;
    } else {
        stockInfo.classList.remove('bajo');
    }

    // Descripción
    document.getElementById('productoDescripcion').textContent = producto.descripcion_producto || 'Sin descripción disponible';
    document.getElementById('descripcionCompleta').textContent = producto.descripcion_producto || 'Este producto aún no tiene una descripción detallada.';

    // Cantidad máxima
    const cantidadInput = document.getElementById('cantidadInput');
    cantidadInput.max = producto.stock_producto;
    document.getElementById('maxCantidad').textContent = producto.stock_producto;

    // Especificaciones
    document.getElementById('especSku').textContent = producto.codigo_producto || 'N/A';
    document.getElementById('especCategoria').textContent = producto.nombre_categoria || 'Sin categoría';
    document.getElementById('especStock').textContent = `${producto.stock_producto} unidades`;
}

async function cargarProductosRelacionados() {
    try {
        let url = `${SERVER_URL}/api/productos`;
        if (categoriaActual) {
            url += `?categoria=${categoriaActual}`;
        }

        const response = await fetch(url);
        const data = await response.json();

        if (data.success) {
            // Filtrar el producto actual y tomar solo 4
            const relacionados = data.productos
                .filter(p => p.id_producto !== productoActual.id_producto)
                .slice(0, 4);

            mostrarProductosRelacionados(relacionados);
        }
    } catch (error) {
        console.error('Error cargando productos relacionados:', error);
    }
}

function mostrarProductosRelacionados(productos) {
    const grid = document.getElementById('productosRelacionados');

    if (productos.length === 0) {
        grid.innerHTML = '<div class="loading"><p>No hay productos relacionados</p></div>';
        return;
    }

    grid.innerHTML = productos.map(p => `
        <div class="producto-relacionado" onclick="irAProducto(${p.id_producto})">
            <div class="producto-relacionado-img">
                ${p.imagen_producto ? 
                    `<img src="${p.imagen_producto}" alt="${p.nombre_producto}">` :
                    '<i class="fas fa-image" style="font-size: 3rem; color: rgba(255,255,255,0.3)"></i>'
                }
            </div>
            <div class="producto-relacionado-info">
                <div class="producto-relacionado-nombre">${p.nombre_producto}</div>
                <div class="producto-relacionado-precio">S/. ${parseFloat(p.precio_producto).toFixed(2)}</div>
            </div>
        </div>
    `).join('');
}

function irAProducto(productoId) {
    window.location.href = `producto-detalle.html?id=${productoId}`;
}

function cambiarCantidad(delta) {
    const input = document.getElementById('cantidadInput');
    const nuevaCantidad = parseInt(input.value) + delta;
    const max = parseInt(input.max);

    if (nuevaCantidad >= 1 && nuevaCantidad <= max) {
        input.value = nuevaCantidad;
    }
}

async function agregarAlCarrito() {
    if (!productoActual) return;

    const cantidad = parseInt(document.getElementById('cantidadInput').value);

    try {
        const response = await fetch(`${SERVER_URL}/api/carrito`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                userId: userId,
                productoId: productoActual.id_producto,
                cantidad: cantidad
            })
        });

        const data = await response.json();

        if (data.success) {
            mostrarNotificacion(`${cantidad} producto(s) agregado(s) al carrito`);
            await cargarContadores();
        } else {
            mostrarNotificacion(data.message, 'error');
        }
    } catch (error) {
        console.error('Error agregando al carrito:', error);
        mostrarNotificacion('Error al agregar al carrito', 'error');
    }
}

function comprarAhora() {
    agregarAlCarrito();
    setTimeout(() => {
        window.location.href = 'tienda.html#carrito';
    }, 1000);
}

async function toggleDeseo() {
    if (!productoActual) return;

    try {
        // Verificar si ya está en deseos
        const checkResponse = await fetch(`${SERVER_URL}/api/lista-deseos/${userId}`);
        const checkData = await checkResponse.json();
        
        const enDeseos = checkData.success && checkData.deseos.some(d => d.id_producto === productoActual.id_producto);

        if (enDeseos) {
            // Eliminar de deseos
            const response = await fetch(`${SERVER_URL}/api/lista-deseos/${userId}/${productoActual.id_producto}`, {
                method: 'DELETE'
            });

            const data = await response.json();
            if (data.success) {
                document.getElementById('btnDeseoFloating').classList.remove('active');
                mostrarNotificacion('Eliminado de lista de deseos');
                await cargarContadores();
            }
        } else {
            // Agregar a deseos
            const response = await fetch(`${SERVER_URL}/api/lista-deseos`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: userId,
                    productoId: productoActual.id_producto
                })
            });

            const data = await response.json();
            if (data.success) {
                document.getElementById('btnDeseoFloating').classList.add('active');
                mostrarNotificacion('Agregado a lista de deseos');
                await cargarContadores();
            } else {
                mostrarNotificacion(data.message, 'error');
            }
        }
    } catch (error) {
        console.error('Error con lista de deseos:', error);
        mostrarNotificacion('Error al actualizar lista de deseos', 'error');
    }
}

async function verificarDeseo() {
    if (!productoActual) return;

    try {
        const response = await fetch(`${SERVER_URL}i/lista-deseos/${userId}`);
        const data = await response.json();

        if (data.success) {
            const enDeseos = data.deseos.some(d => d.id_producto === productoActual.id_producto);
            if (enDeseos) {
                document.getElementById('btnDeseoFloating').classList.add('active');
            }
        }
    } catch (error) {
        console.error('Error verificando deseos:', error);
    }
}

async function cargarContadores() {
    try {
        // Carrito
        const carritoResponse = await fetch(`${SERVER_URL}/api/carrito/${userId}`);
        const carritoData = await carritoResponse.json();
        if (carritoData.success) {
            document.getElementById('carritoCount').textContent = carritoData.cantidad_items;
        }

        // Deseos
        const deseosResponse = await fetch(`${SERVER_URL}/api/lista-deseos/${userId}`);
        const deseosData = await deseosResponse.json();
        if (deseosData.success) {
            document.getElementById('deseosCount').textContent = deseosData.deseos.length;
        }
    } catch (error) {
        console.error('Error cargando contadores:', error);
    }
}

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
    document.getElementById('loadingState').innerHTML = `
        <i class="fas fa-exclamation-triangle"></i>
        <p>${mensaje}</p>
        <button class="btn-back" onclick="window.location.href='tienda.html'" style="margin-top: 1rem;">
            <i class="fas fa-arrow-left"></i>
            Volver a la tienda
        </button>
    `;
}