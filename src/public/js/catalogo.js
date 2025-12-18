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

window.verDetalles = verDetalles; 
window.editarProducto = editarProducto;
window.eliminarProducto = eliminarProducto;
window.cerrarModal = cerrarModal;
window.cerrarModalDetalles = cerrarModalDetalles;
window.editarDesdeDetalles = editarDesdeDetalles;
window.eliminarDesdeDetalles = eliminarDesdeDetalles;


let productos = [];
let categorias = [];
let productoEditando = null;
let productoDetalles = null;

document.addEventListener('DOMContentLoaded', function() {
    cargarCategorias();
    cargarProductos();
    configurarEventos();
});

function configurarEventos() {
    document.getElementById('btnAgregarProducto').addEventListener('click', abrirModalNuevo);
    document.getElementById('btnFiltrar').addEventListener('click', aplicarFiltros);
    document.getElementById('productoForm').addEventListener('submit', guardarProducto);
    document.getElementById('searchInput').addEventListener('input', debounce(aplicarFiltros, 500));
}

async function cargarCategorias() {
    try {
        const response = await fetch(`${SERVER_URL}/api/categorias`);
        const data = await response.json();
        
        if (data.success) {
            categorias = data.categorias;
            llenarSelectCategorias();
        }
    } catch (error) {
        console.error('Error cargando categorías:', error);
    }
}

function llenarSelectCategorias() {
    const selectFilter = document.getElementById('categoriaFilter');
    const selectForm = document.getElementById('categoriaProducto');
    
    selectFilter.innerHTML = '<option value="todos">Todas las categorías</option>';
    selectForm.innerHTML = '<option value="">Sin categoría</option>';
    
    categorias.forEach(cat => {
        selectFilter.innerHTML += `<option value="${cat.id_categoria}">${cat.nombre_categoria} (${cat.cantidad_productos})</option>`;
        selectForm.innerHTML += `<option value="${cat.id_categoria}">${cat.nombre_categoria}</option>`;
    });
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

function mostrarProductos(productos) {
    const grid = document.getElementById('productosGrid');
    const count = document.getElementById('productosCount');
    
    count.textContent = `${productos.length} producto${productos.length !== 1 ? 's' : ''}`;
    
    if (productos.length === 0) {
        grid.innerHTML = `
            <div class="loading-spinner">
                <i class="fas fa-box-open"></i>
                <p>No se encontraron productos</p>
            </div>
        `;
        return;
    }
    
    grid.innerHTML = productos.map(p => `
        <div class="producto-card" onclick="verDetalles(${p.id_producto})">
            <div class="producto-imagen">
                ${p.imagen_producto ? 
                    `<img src="${p.imagen_producto}" alt="${p.nombre_producto}" onerror="this.parentElement.innerHTML='<i class=\\'fas fa-image\\'></i>'">` :
                    '<i class="fas fa-image"></i>'
                }
            </div>
            <div class="producto-info">
                ${p.nombre_categoria ? `<span class="producto-categoria">${p.nombre_categoria}</span>` : ''}
                <h3 class="producto-nombre">${p.nombre_producto}</h3>
                <p class="producto-descripcion">${p.descripcion_producto || 'Sin descripción'}</p>
                <div class="producto-footer">
                    <span class="producto-precio">S/. ${parseFloat(p.precio_producto).toFixed(2)}</span>
                    <span class="producto-stock ${p.stock_producto < 10 ? 'bajo' : ''}">
                        <i class="fas fa-cubes"></i> ${p.stock_producto} unidades
                    </span>
                </div>
                <div class="producto-actions" onclick="event.stopPropagation()">
                    <button class="btn-icon edit" onclick="editarProducto(${p.id_producto})" title="Editar">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon delete" onclick="eliminarProducto(${p.id_producto})" title="Eliminar">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

function mostrarCargando() {
    const grid = document.getElementById('productosGrid');
    grid.innerHTML = `
        <div class="loading-spinner">
            <i class="fas fa-spinner fa-spin"></i>
            <p>Cargando productos...</p>
        </div>
    `;
}

async function aplicarFiltros() {
    const categoria = document.getElementById('categoriaFilter').value;
    const search = document.getElementById('searchInput').value;
    const ordenar = document.getElementById('ordenarFilter').value;
    
    // Crear un objeto para manejar los parámetros de la URL
    const params = new URLSearchParams();

    if (categoria && categoria !== 'todos') {
        params.append('categoria', categoria);
    }
    
    if (search) {
        params.append('search', search);
    }
    
    if (ordenar) {
        params.append('ordenar', ordenar);
    }

    // Construir la URL final
    const url = `${SERVER_URL}/api/productos?${params.toString()}`;
    
    try {
        mostrarCargando();
        const response = await fetch(url);
        const data = await response.json();
        
        if (data.success) {
            productos = data.productos;
            mostrarProductos(productos);
        } else {
            // Manejar error de API si 'data.success' es false
            mostrarError(data.message || 'No se pudieron aplicar los filtros.');
        }
    } catch (error) {
        console.error('Error aplicando filtros:', error);
        mostrarError('Error al filtrar productos');
    }
}

function abrirModalNuevo() {
    productoEditando = null;
    document.getElementById('modalTitle').textContent = 'Agregar Producto';
    document.getElementById('productoForm').reset();
    document.getElementById('productoId').value = '';
    document.getElementById('estadoProducto').value = '1';
    document.getElementById('modalProducto').classList.add('active');
}

function editarProducto(id) {
    const producto = productos.find(p => p.id_producto === id);
    if (!producto) return;
    
    productoEditando = producto;
    document.getElementById('modalTitle').textContent = 'Editar Producto';
    document.getElementById('productoId').value = producto.id_producto;
    document.getElementById('nombreProducto').value = producto.nombre_producto;
    document.getElementById('descripcionProducto').value = producto.descripcion_producto || '';
    document.getElementById('precioProducto').value = producto.precio_producto;
    document.getElementById('stockProducto').value = producto.stock_producto;
    document.getElementById('categoriaProducto').value = producto.id_categoria || '';
    document.getElementById('codigoProducto').value = producto.codigo_producto || '';
    document.getElementById('imagenProducto').value = producto.imagen_producto || '';
    document.getElementById('estadoProducto').value = producto.estado_producto ? '1' : '0';
    
    document.getElementById('modalProducto').classList.add('active');
}

async function guardarProducto(e) {
    e.preventDefault();
    
    const id = document.getElementById('productoId').value;
    const producto = {
        nombre: document.getElementById('nombreProducto').value,
        descripcion: document.getElementById('descripcionProducto').value,
        precio: parseFloat(document.getElementById('precioProducto').value),
        stock: parseInt(document.getElementById('stockProducto').value),
        categoria: document.getElementById('categoriaProducto').value || null,
        codigo: document.getElementById('codigoProducto').value,
        imagen: document.getElementById('imagenProducto').value,
        estado: document.getElementById('estadoProducto').value === '1' ? 1 : 0
    };
    
    try {
        const url = id ? `${SERVER_URL}/api/productos/${id}` : `${SERVER_URL}/api/productos`;
        const method = id ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(producto)
        });
        
        const data = await response.json();
        
        if (data.success) {
            mostrarNotificacion(data.message);
            cerrarModal();
            cargarProductos();
            cargarCategorias();
        } else {
            mostrarNotificacion(data.message, 'error');
        }
    } catch (error) {
        console.error('Error guardando producto:', error);
        mostrarNotificacion('Error al guardar el producto', 'error');
    }
}

async function eliminarProducto(id) {
    if (!confirm('¿Estás seguro de eliminar este producto?')) return;
    
    try {
        const response = await fetch(`${SERVER_URL}/api/productos/${id}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (data.success) {
            mostrarNotificacion('Producto eliminado exitosamente');
            cargarProductos();
            cargarCategorias();
        } else {
            mostrarNotificacion(data.message, 'error');
        }
    } catch (error) {
        console.error('Error eliminando producto:', error);
        mostrarNotificacion('Error al eliminar el producto', 'error');
    }
}

async function verDetalles(id) {
    try {
        const response = await fetch(`${SERVER_URL}/api/productos/${id}`);
        const data = await response.json();
        
        if (data.success) {
            productoDetalles = data.producto;
            mostrarModalDetalles(data.producto);
        }
    } catch (error) {
        console.error('Error obteniendo detalles:', error);
    }
}

function mostrarModalDetalles(producto) {
    document.getElementById('detallesNombre').textContent = producto.nombre_producto;
    document.getElementById('detallesCategoria').textContent = producto.nombre_categoria || 'Sin categoría';
    document.getElementById('detallesDescripcion').textContent = producto.descripcion_producto || 'Sin descripción';
    document.getElementById('detallesPrecio').textContent = `S/. ${parseFloat(producto.precio_producto).toFixed(2)}`;
    document.getElementById('detallesStock').textContent = `${producto.stock_producto} unidades`;
    document.getElementById('detallesCodigo').textContent = producto.codigo_producto || 'N/A';
    
    const imgElement = document.getElementById('detallesImagen');
    if (producto.imagen_producto) {
        imgElement.src = producto.imagen_producto;
        imgElement.onerror = function() {
            this.parentElement.innerHTML = '<i class="fas fa-image" style="font-size: 4rem; color: rgba(255,255,255,0.3)"></i>';
        };
    } else {
        imgElement.parentElement.innerHTML = '<i class="fas fa-image" style="font-size: 4rem; color: rgba(255,255,255,0.3)"></i>';
    }
    
    document.getElementById('modalDetalles').classList.add('active');
}

function editarDesdeDetalles() {
    cerrarModalDetalles();
    if (productoDetalles) {
        editarProducto(productoDetalles.id_producto);
    }
}

function eliminarDesdeDetalles() {
    if (productoDetalles) {
        eliminarProducto(productoDetalles.id_producto);
        cerrarModalDetalles();
    }
}

function cerrarModal() {
    document.getElementById('modalProducto').classList.remove('active');
    document.getElementById('productoForm').reset();
    productoEditando = null;
}

function cerrarModalDetalles() {
    document.getElementById('modalDetalles').classList.remove('active');
    productoDetalles = null;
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
    const grid = document.getElementById('productosGrid');
    grid.innerHTML = `
        <div class="loading-spinner">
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

// Cerrar modales al hacer clic fuera
document.addEventListener('click', function(e) {
    const modalProducto = document.getElementById('modalProducto');
    const modalDetalles = document.getElementById('modalDetalles');
    
    if (e.target === modalProducto) {
        cerrarModal();
    }
    if (e.target === modalDetalles) {
        cerrarModalDetalles();
    }
});

// Atajos de teclado
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        cerrarModal();
        cerrarModalDetalles();
    }
});
