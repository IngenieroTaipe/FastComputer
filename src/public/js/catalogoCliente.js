// Productos de ejemplo (simulando base de datos)
let productos = [
    {
        id: 1,
        nombre: "Laptop Gaming ROG Strix G15",
        codigo: "LPT-001",
        descripcion: "Laptop gaming de alto rendimiento con RTX 4060, ideal para gaming y diseño",
        precio: 4299.99,
        stock: 15,
        categoria: "Laptops",
        imagen: "https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=400",
        opciones: {
            colores: ["Negro", "Blanco", "Gris Espacial"],
            almacenamiento: ["512GB SSD", "1TB SSD", "2TB SSD"],
            ram: ["16GB", "32GB", "64GB"]
        }
    },
    {
        id: 2,
        nombre: "PC Gamer RTX 4070 Ti",
        codigo: "PC-002",
        descripcion: "PC Gamer de última generación con Intel i7-13700K y RTX 4070 Ti",
        precio: 8299.99,
        stock: 8,
        categoria: "Desktops",
        imagen: "https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=400",
        opciones: {
            colores: ["Negro", "RGB"],
            almacenamiento: ["1TB SSD", "2TB SSD"],
            ram: ["32GB", "64GB"]
        }
    },
    {
        id: 3,
        nombre: "MacBook Pro M3 14\"",
        codigo: "LPT-003",
        descripcion: "MacBook Pro con chip M3, perfecto para desarrollo y creatividad",
        precio: 6599.99,
        stock: 12,
        categoria: "Laptops",
        imagen: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400",
        opciones: {
            colores: ["Plata", "Gris Espacial"],
            almacenamiento: ["512GB SSD", "1TB SSD"],
            ram: ["16GB", "32GB"]
        }
    },
    {
        id: 4,
        nombre: "Monitor Gaming 27\" 165Hz",
        codigo: "MON-004",
        descripcion: "Monitor gaming curvo QHD con 165Hz y tiempo de respuesta de 1ms",
        precio: 1149.99,
        stock: 25,
        categoria: "Accesorios",
        imagen: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400",
        opciones: {
            colores: ["Negro"],
            tamaño: ["27\"", "32\""]
        }
    },
    {
        id: 5,
        nombre: "Teclado Mecánico RGB",
        codigo: "TEC-005",
        descripcion: "Teclado mecánico gaming con switches blue y iluminación RGB personalizable",
        precio: 299.99,
        stock: 40,
        categoria: "Accesorios",
        imagen: "https://images.unsplash.com/photo-1595225476474-87563907a212?w=400",
        opciones: {
            colores: ["Negro", "Blanco"],
            switches: ["Blue", "Red", "Brown"]
        }
    },
    {
        id: 6,
        nombre: "Mouse Gaming Inalámbrico",
        codigo: "MOU-006",
        descripcion: "Mouse gaming de alta precisión con sensor de 25,000 DPI",
        precio: 259.99,
        stock: 50,
        categoria: "Accesorios",
        imagen: "https://images.unsplash.com/photo-1527814050087-3793815479db?w=400",
        opciones: {
            colores: ["Negro", "Blanco", "Rosa"]
        }
    },
    {
        id: 7,
        nombre: "Laptop Dell XPS 15",
        codigo: "LPT-007",
        descripcion: "Laptop premium para profesionales con pantalla 4K OLED",
        precio: 5999.99,
        stock: 10,
        categoria: "Laptops",
        imagen: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400",
        opciones: {
            colores: ["Plata", "Negro"],
            almacenamiento: ["512GB SSD", "1TB SSD"],
            ram: ["16GB", "32GB"]
        }
    },
    {
        id: 8,
        nombre: "Tarjeta Gráfica RTX 4080",
        codigo: "GPU-008",
        descripcion: "Tarjeta gráfica NVIDIA RTX 4080 con 16GB GDDR6X",
        precio: 3999.99,
        stock: 6,
        categoria: "Desktops",
        imagen: "https://images.unsplash.com/photo-1591488320449-011701bb6704?w=400",
        opciones: {
            marca: ["ASUS", "MSI", "Gigabyte"]
        }
    },
    {
        id: 9,
        nombre: "SSD NVMe 2TB Samsung",
        codigo: "SSD-009",
        descripcion: "Disco SSD NVMe Gen 4 de 2TB con velocidades de hasta 7000 MB/s",
        precio: 629.99,
        stock: 30,
        categoria: "Accesorios",
        imagen: "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=400",
        opciones: {
            capacidad: ["1TB", "2TB", "4TB"]
        }
    },
    {
        id: 10,
        nombre: "RAM DDR5 32GB Corsair",
        codigo: "RAM-010",
        descripcion: "Memoria RAM DDR5 32GB (2x16GB) 6000MHz con RGB",
        precio: 529.99,
        stock: 35,
        categoria: "Accesorios",
        imagen: "https://images.unsplash.com/photo-1541348263662-e068662d82af?w=400",
        opciones: {
            capacidad: ["16GB", "32GB", "64GB"],
            velocidad: ["5600MHz", "6000MHz", "6400MHz"]
        }
    },
    {
        id: 11,
        nombre: "Auriculares Gaming 7.1",
        codigo: "AUD-011",
        descripcion: "Auriculares gaming con sonido surround 7.1 y micrófono extraíble",
        precio: 399.99,
        stock: 28,
        categoria: "Accesorios",
        imagen: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=400",
        opciones: {
            colores: ["Negro", "Rojo", "Azul"],
            conexion: ["USB", "Jack 3.5mm", "Wireless"]
        }
    },
    {
        id: 12,
        nombre: "Webcam 4K Pro",
        codigo: "CAM-012",
        descripcion: "Webcam 4K con enfoque automático y corrección de luz",
        precio: 499.99,
        stock: 20,
        categoria: "Accesorios",
        imagen: "https://images.unsplash.com/photo-1614624532983-4ce03382d63d?w=400",
        opciones: {
            resolucion: ["1080p", "4K"]
        }
    }
];

// Carrito de compras
let carrito = [];
let productosFiltrados = [...productos];
const PRODUCTOS_POR_PAGINA = 9;
let paginaActual = 1;

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    cargarCarritoDesdeStorage();
    actualizarEstadisticas();
    cargarProductos();
    inicializarEventos();
    actualizarBadgeCarrito();
});

// Cargar carrito desde localStorage
function cargarCarritoDesdeStorage() {
    const carritoGuardado = localStorage.getItem('carrito');
    if (carritoGuardado) {
        carrito = JSON.parse(carritoGuardado);
    }
}

// Guardar carrito en localStorage
function guardarCarritoEnStorage() {
    localStorage.setItem('carrito', JSON.stringify(carrito));
}

// Actualizar estadísticas
function actualizarEstadisticas() {
    const totalProductos = productos.length;
    const totalCategorias = [...new Set(productos.map(p => p.categoria))].length;
    const totalStock = productos.reduce((sum, p) => sum + p.stock, 0);
    
    document.getElementById('totalProducts').textContent = totalProductos;
    document.getElementById('totalCategories').textContent = totalCategorias;
    document.getElementById('totalStock').textContent = totalStock;
}

// Cargar productos con paginación
function cargarProductos() {
    const grid = document.getElementById('productsGrid');
    
    if (productosFiltrados.length === 0) {
        grid.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 60px 20px;">
                <i class="fas fa-box-open" style="font-size: 64px; color: #666; margin-bottom: 20px;"></i>
                <p style="font-size: 18px; color: #666;">No se encontraron productos</p>
            </div>
        `;
        document.getElementById('pagination').innerHTML = '';
        return;
    }
    
    const inicio = (paginaActual - 1) * PRODUCTOS_POR_PAGINA;
    const fin = inicio + PRODUCTOS_POR_PAGINA;
    const productosAPagina = productosFiltrados.slice(inicio, fin);
    
    grid.innerHTML = '';
    
    productosAPagina.forEach(producto => {
        const card = crearCardProducto(producto);
        grid.appendChild(card);
    });
    
    crearPaginacion();
}

// Crear tarjeta de producto
function crearCardProducto(producto) {
    const card = document.createElement('div');
    card.className = 'producto-card';
    
    const stockBajo = producto.stock < 10;
    
    card.innerHTML = `
        <div class="producto-imagen-container" onclick="verDetallesProducto(${producto.id})">
            <img src="${producto.imagen}" alt="${producto.nombre}" onerror="this.src='https://via.placeholder.com/400x300?text=Sin+Imagen'">
            ${stockBajo ? '<span class="badge-stock-bajo">Stock Limitado</span>' : ''}
        </div>
        <div class="producto-info">
            <span class="producto-categoria">${producto.categoria}</span>
            <h3 class="producto-nombre" onclick="verDetallesProducto(${producto.id})">${producto.nombre}</h3>
            <p class="producto-descripcion">${producto.descripcion}</p>
            <div class="producto-precio-stock">
                <span class="producto-precio">S/ ${producto.precio.toFixed(2)}</span>
                <span class="producto-stock">
                    <i class="fas fa-boxes"></i>
                    ${producto.stock} disponibles
                </span>
            </div>
            <button class="btn-add-cart" onclick="abrirModalOpciones(${producto.id})">
                <i class="fas fa-shopping-cart"></i>
                Agregar al Carrito
            </button>
        </div>
    `;
    
    return card;
}

// Crear paginación
function crearPaginacion() {
    const pagination = document.getElementById('pagination');
    const totalPaginas = Math.ceil(productosFiltrados.length / PRODUCTOS_POR_PAGINA);
    
    if (totalPaginas <= 1) {
        pagination.innerHTML = '';
        return;
    }
    
    let html = '';
    
    // Botón anterior
    html += `
        <button class="pagination-btn ${paginaActual === 1 ? 'disabled' : ''}" 
                onclick="cambiarPagina(${paginaActual - 1})"
                ${paginaActual === 1 ? 'disabled' : ''}>
            <i class="fas fa-chevron-left"></i>
        </button>
    `;
    
    // Números de página
    for (let i = 1; i <= totalPaginas; i++) {
        if (i === 1 || i === totalPaginas || (i >= paginaActual - 1 && i <= paginaActual + 1)) {
            html += `
                <button class="pagination-btn ${i === paginaActual ? 'active' : ''}" 
                        onclick="cambiarPagina(${i})">
                    ${i}
                </button>
            `;
        } else if (i === paginaActual - 2 || i === paginaActual + 2) {
            html += '<span class="pagination-dots">...</span>';
        }
    }
    
    // Botón siguiente
    html += `
        <button class="pagination-btn ${paginaActual === totalPaginas ? 'disabled' : ''}" 
                onclick="cambiarPagina(${paginaActual + 1})"
                ${paginaActual === totalPaginas ? 'disabled' : ''}>
            <i class="fas fa-chevron-right"></i>
        </button>
    `;
    
    pagination.innerHTML = html;
}

// Cambiar página
function cambiarPagina(pagina) {
    const totalPaginas = Math.ceil(productosFiltrados.length / PRODUCTOS_POR_PAGINA);
    if (pagina < 1 || pagina > totalPaginas) return;
    
    paginaActual = pagina;
    cargarProductos();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Inicializar eventos
function inicializarEventos() {
    // Búsqueda
    document.getElementById('searchInput').addEventListener('input', aplicarFiltros);
    
    // Filtros
    document.getElementById('categoryFilter').addEventListener('change', aplicarFiltros);
    document.getElementById('priceFilter').addEventListener('change', aplicarFiltros);
    document.getElementById('sortFilter').addEventListener('change', aplicarFiltros);
}

// Aplicar filtros
function aplicarFiltros() {
    const busqueda = document.getElementById('searchInput').value.toLowerCase();
    const categoria = document.getElementById('categoryFilter').value;
    const precioRango = document.getElementById('priceFilter').value;
    const ordenar = document.getElementById('sortFilter').value;
    
    // Filtrar por búsqueda y categoría
    productosFiltrados = productos.filter(producto => {
        const coincideBusqueda = producto.nombre.toLowerCase().includes(busqueda) ||
                                 producto.descripcion.toLowerCase().includes(busqueda) ||
                                 producto.codigo.toLowerCase().includes(busqueda);
        
        const coincideCategoria = categoria === 'todas' || producto.categoria === categoria;
        
        // Filtrar por precio
        let coincidePrecio = true;
        if (precioRango !== 'todos') {
            if (precioRango === '0-1000') {
                coincidePrecio = producto.precio < 1000;
            } else if (precioRango === '1000-3000') {
                coincidePrecio = producto.precio >= 1000 && producto.precio < 3000;
            } else if (precioRango === '3000-5000') {
                coincidePrecio = producto.precio >= 3000 && producto.precio < 5000;
            } else if (precioRango === '5000+') {
                coincidePrecio = producto.precio >= 5000;
            }
        }
        
        return coincideBusqueda && coincideCategoria && coincidePrecio;
    });
    
    // Ordenar
    switch(ordenar) {
        case 'nombre-asc':
            productosFiltrados.sort((a, b) => a.nombre.localeCompare(b.nombre));
            break;
        case 'nombre-desc':
            productosFiltrados.sort((a, b) => b.nombre.localeCompare(a.nombre));
            break;
        case 'precio-asc':
            productosFiltrados.sort((a, b) => a.precio - b.precio);
            break;
        case 'precio-desc':
            productosFiltrados.sort((a, b) => b.precio - a.precio);
            break;
    }
    
    paginaActual = 1;
    cargarProductos();
}

// Ver detalles del producto
function verDetallesProducto(id) {
    const producto = productos.find(p => p.id === id);
    if (!producto) return;
    
    mostrarLoading();
    
    setTimeout(() => {
        abrirModalOpciones(id);
        ocultarLoading();
    }, 300);
}

// Abrir modal de opciones del producto
function abrirModalOpciones(id) {
    const producto = productos.find(p => p.id === id);
    if (!producto) return;
    
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.id = 'modalOpciones';
    
    let opcionesHTML = '';
    if (producto.opciones) {
        for (const [key, valores] of Object.entries(producto.opciones)) {
            const nombreOpcion = key.charAt(0).toUpperCase() + key.slice(1);
            opcionesHTML += `
                <div class="opcion-grupo">
                    <label>${nombreOpcion}:</label>
                    <select id="opcion-${key}" class="opcion-select">
                        ${valores.map(v => `<option value="${v}">${v}</option>`).join('')}
                    </select>
                </div>
            `;
        }
    }
    
    modal.innerHTML = `
        <div class="modal-content modal-opciones">
            <button class="modal-close" onclick="cerrarModalOpciones()">
                <i class="fas fa-times"></i>
            </button>
            
            <div class="modal-producto-detalle">
                <div class="modal-producto-imagen">
                    <img src="${producto.imagen}" alt="${producto.nombre}" onerror="this.src='https://via.placeholder.com/400x300?text=Sin+Imagen'">
                </div>
                
                <div class="modal-producto-info">
                    <span class="producto-categoria">${producto.categoria}</span>
                    <h2>${producto.nombre}</h2>
                    <p class="producto-descripcion">${producto.descripcion}</p>
                    
                    <div class="producto-detalles">
                        <div class="detalle-item">
                            <i class="fas fa-tag"></i>
                            <span>Código: ${producto.codigo}</span>
                        </div>
                        <div class="detalle-item">
                            <i class="fas fa-boxes"></i>
                            <span>${producto.stock} unidades disponibles</span>
                        </div>
                    </div>
                    
                    ${opcionesHTML ? `
                        <div class="opciones-container">
                            <h3>Personaliza tu producto:</h3>
                            ${opcionesHTML}
                        </div>
                    ` : ''}
                    
                    <div class="cantidad-container">
                        <label>Cantidad:</label>
                        <div class="cantidad-control">
                            <button onclick="cambiarCantidad(-1)" class="btn-cantidad">
                                <i class="fas fa-minus"></i>
                            </button>
                            <input type="number" id="cantidadProducto" value="1" min="1" max="${producto.stock}" readonly>
                            <button onclick="cambiarCantidad(1)" class="btn-cantidad">
                                <i class="fas fa-plus"></i>
                            </button>
                        </div>
                    </div>
                    
                    <div class="precio-total">
                        <span>Precio Total:</span>
                        <span class="precio-valor" id="precioTotal">S/ ${producto.precio.toFixed(2)}</span>
                    </div>
                    
                    <button class="btn-agregar-carrito" onclick="agregarAlCarrito(${producto.id})">
                        <i class="fas fa-shopping-cart"></i>
                        Agregar al Carrito
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    setTimeout(() => modal.classList.add('active'), 10);
    
    // Actualizar precio total al cambiar cantidad
    document.getElementById('cantidadProducto').addEventListener('input', function() {
        actualizarPrecioTotal(producto.precio);
    });
}

// Cambiar cantidad
function cambiarCantidad(delta) {
    const input = document.getElementById('cantidadProducto');
    let cantidad = parseInt(input.value) + delta;
    const max = parseInt(input.max);
    
    if (cantidad < 1) cantidad = 1;
    if (cantidad > max) cantidad = max;
    
    input.value = cantidad;
    
    // Obtener el precio del producto del DOM
    const precioTexto = document.querySelector('.precio-valor').textContent;
    const precioUnitario = parseFloat(precioTexto.replace('S/', '').trim()) / parseInt(input.value);
    actualizarPrecioTotal(precioUnitario);
}

// Actualizar precio total
function actualizarPrecioTotal(precioUnitario) {
    const cantidad = parseInt(document.getElementById('cantidadProducto').value);
    const total = precioUnitario * cantidad;
    document.getElementById('precioTotal').textContent = `S/ ${total.toFixed(2)}`;
}

// Cerrar modal de opciones
function cerrarModalOpciones() {
    const modal = document.getElementById('modalOpciones');
    if (modal) {
        modal.classList.remove('active');
        setTimeout(() => modal.remove(), 300);
    }
}

// Agregar al carrito
function agregarAlCarrito(id) {
    const producto = productos.find(p => p.id === id);
    if (!producto) return;
    
    const cantidad = parseInt(document.getElementById('cantidadProducto').value);
    
    // Recoger opciones seleccionadas
    const opcionesSeleccionadas = {};
    if (producto.opciones) {
        for (const key of Object.keys(producto.opciones)) {
            const select = document.getElementById(`opcion-${key}`);
            if (select) {
                opcionesSeleccionadas[key] = select.value;
            }
        }
    }
    
    // Verificar si el producto con las mismas opciones ya está en el carrito
    const productoExistente = carrito.find(item => 
        item.id === id && 
        JSON.stringify(item.opciones) === JSON.stringify(opcionesSeleccionadas)
    );
    
    if (productoExistente) {
        // Verificar que no exceda el stock
        if (productoExistente.cantidad + cantidad <= producto.stock) {
            productoExistente.cantidad += cantidad;
            mostrarNotificacion('Cantidad actualizada en el carrito', 'success');
        } else {
            mostrarNotificacion('No hay suficiente stock disponible', 'error');
            return;
        }
    } else {
        // Agregar nuevo producto al carrito
        carrito.push({
            id: producto.id,
            nombre: producto.nombre,
            precio: producto.precio,
            cantidad: cantidad,
            imagen: producto.imagen,
            opciones: opcionesSeleccionadas,
            stock: producto.stock
        });
        mostrarNotificacion('Producto agregado al carrito', 'success');
    }
    
    guardarCarritoEnStorage();
    actualizarBadgeCarrito();
    cerrarModalOpciones();
}

// Actualizar badge del carrito
function actualizarBadgeCarrito() {
    const totalItems = carrito.reduce((sum, item) => sum + item.cantidad, 0);
    const badge = document.querySelector('.cart-badge');
    
    if (badge) {
        badge.textContent = totalItems;
        badge.style.display = totalItems > 0 ? 'flex' : 'none';
    }
}

// Ver carrito (aquí puedes redirigir a una página de carrito o abrir un modal)
function verCarrito() {
    if (carrito.length === 0) {
        mostrarNotificacion('El carrito está vacío', 'info');
        return;
    }
    
    // Por ahora mostramos un modal con el resumen del carrito
    mostrarModalCarrito();
}

// Mostrar modal del carrito
function mostrarModalCarrito() {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.id = 'modalCarrito';
    
    let carritoHTML = '';
    let total = 0;
    
    carrito.forEach((item, index) => {
        const subtotal = item.precio * item.cantidad;
        total += subtotal;
        
        let opcionesTexto = '';
        if (item.opciones && Object.keys(item.opciones).length > 0) {
            opcionesTexto = Object.entries(item.opciones)
                .map(([key, value]) => `${key}: ${value}`)
                .join(', ');
        }
        
        carritoHTML += `
            <div class="carrito-item">
                <img src="${item.imagen}" alt="${item.nombre}">
                <div class="carrito-item-info">
                    <h4>${item.nombre}</h4>
                    ${opcionesTexto ? `<p class="opciones-texto">${opcionesTexto}</p>` : ''}
                    <p class="precio">S/ ${item.precio.toFixed(2)} x ${item.cantidad}</p>
                </div>
                <div class="carrito-item-acciones">
                    <span class="subtotal">S/ ${subtotal.toFixed(2)}</span>
                    <button onclick="eliminarDelCarrito(${index})" class="btn-eliminar">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    });
    
    modal.innerHTML = `
        <div class="modal-content modal-carrito">
            <div class="modal-header">
                <h2><i class="fas fa-shopping-cart"></i> Mi Carrito</h2>
                <button class="modal-close" onclick="cerrarModalCarrito()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            
            <div class="modal-body">
                ${carritoHTML}
            </div>
            
            <div class="modal-footer">
                <div class="total-carrito">
                    <span>Total:</span>
                    <span class="total-precio">S/ ${total.toFixed(2)}</span>
                </div>
                <div class="carrito-acciones">
                    <button onclick="vaciarCarrito()" class="btn-secondary">
                        <i class="fas fa-trash-alt"></i>
                        Vaciar Carrito
                    </button>
                    <button onclick="procesarCompra()" class="btn-primary">
                        <i class="fas fa-credit-card"></i>
                        Procesar Compra
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    setTimeout(() => modal.classList.add('active'), 10);
}

// Cerrar modal del carrito
function cerrarModalCarrito() {
    const modal = document.getElementById('modalCarrito');
    if (modal) {
        modal.classList.remove('active');
        setTimeout(() => modal.remove(), 300);
    }
}

// Eliminar del carrito
function eliminarDelCarrito(index) {
    carrito.splice(index, 1);
    guardarCarritoEnStorage();
    actualizarBadgeCarrito();
    
    if (carrito.length === 0) {
        cerrarModalCarrito();
        mostrarNotificacion('Carrito vacío', 'info');
    } else {
        cerrarModalCarrito();
        setTimeout(() => mostrarModalCarrito(), 100);
    }
}

// Vaciar carrito
function vaciarCarrito() {
    if (confirm('¿Estás seguro de vaciar el carrito?')) {
        carrito = [];
        guardarCarritoEnStorage();
        actualizarBadgeCarrito();
        cerrarModalCarrito();
        mostrarNotificacion('Carrito vaciado', 'info');
    }
}

// Procesar compra
function procesarCompra() {
    mostrarNotificacion('Redirigiendo a la página de pago...', 'success');
    // Aquí puedes redirigir a una página de checkout o procesar el pago
    // window.location.href = 'checkout.html';
}

// Mostrar notificación
function mostrarNotificacion(mensaje, tipo = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification ${tipo}`;
    
    const iconos = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        info: 'fa-info-circle'
    };
    
    notification.innerHTML = `
        <i class="fas ${iconos[tipo]}"></i>
        <span>${mensaje}</span>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Mostrar/ocultar loading
function mostrarLoading() {
    document.getElementById('loadingOverlay').classList.add('active');
}

function ocultarLoading() {
    document.getElementById('loadingOverlay').classList.remove('active');
}