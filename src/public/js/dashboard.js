// Variables globales
let charts = {};

// Inicializar
document.addEventListener('DOMContentLoaded', function() {
    // Verificar sesión de admin
    const userSession = sessionStorage.getItem('currentUser');
    if (!userSession) {
        window.location.href = 'login.html';
        return;
    }

    // Configurar navegación
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', function(e) {
            if (this.hasAttribute('data-section')) {
                e.preventDefault();
                cambiarSeccion(this.dataset.section);
            }
        });
    });

    // Cargar datos iniciales
    cargarDatos();
});

function cambiarSeccion(section) {
    // Actualizar nav activo
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    document.querySelector(`[data-section="${section}"]`).classList.add('active');

    // Mostrar/ocultar secciones
    document.querySelectorAll('.content-section').forEach(sec => {
        sec.classList.remove('active');
    });
    document.getElementById(`section-${section}`).classList.add('active');

    // Actualizar header
    const titles = {
        overview: { title: 'Resumen General', subtitle: 'Vista general de tu negocio' },
        pedidos: { title: 'Gestión de Pedidos', subtitle: 'Administra todos tus pedidos' },
        ventas: { title: 'Análisis de Ventas', subtitle: 'Estadísticas y reportes de ventas' },
        clientes: { title: 'Clientes', subtitle: 'Gestión de tus clientes' }
    };

    document.getElementById('pageTitle').textContent = titles[section].title;
    document.getElementById('pageSubtitle').textContent = titles[section].subtitle;
}

async function cargarDatos() {
    try {
        // Cargar todas las estadísticas
        const [estadisticas, productosMasVendidos, ventasPorMes, ventasPorCategoria, pedidosRecientes] = await Promise.all([
            fetch('/api/dashboard/estadisticas').then(r => r.json()),
            fetch('/api/dashboard/productos-mas-vendidos?limit=5').then(r => r.json()),
            fetch('/api/dashboard/ventas-por-mes').then(r => r.json()),
            fetch('/api/dashboard/ventas-por-categoria').then(r => r.json()),
            fetch('/api/dashboard/pedidos-recientes?limit=10').then(r => r.json())
        ]);

        // Actualizar stats
        if (estadisticas.success) {
            actualizarStats(estadisticas.estadisticas);
        }

        // Mostrar productos más vendidos
        if (productosMasVendidos.success) {
            mostrarProductosMasVendidos(productosMasVendidos.productos);
        }

        // Actualizar gráfico de ventas mensuales
        if (ventasPorMes.success) {
            actualizarGraficoVentasMensuales(ventasPorMes.ventas);
        }

        // Actualizar gráfico de categorías
        if (ventasPorCategoria.success) {
            actualizarGraficoCategorias(ventasPorCategoria.categorias);
        }

        // Mostrar pedidos recientes
        if (pedidosRecientes.success) {
            mostrarPedidosRecientes(pedidosRecientes.pedidos);
        }

    } catch (error) {
        console.error('Error cargando datos del dashboard:', error);
    }
}

function actualizarStats(stats) {
    document.getElementById('totalVentas').textContent = `S/. ${stats.ventas.total_ventas.toFixed(2)}`;
    document.getElementById('ventasMes').textContent = `S/. ${stats.ventas.ventas_mes.toFixed(2)} este mes`;
    
    document.getElementById('totalPedidos').textContent = stats.ventas.total_pedidos;
    document.getElementById('pedidosMes').textContent = `${stats.ventas.pedidos_mes} este mes`;
    
    document.getElementById('totalProductos').textContent = stats.productos.total;
    document.getElementById('stockBajo').textContent = `${stats.productos.stock_bajo} con stock bajo`;
    
    document.getElementById('totalClientes').textContent = stats.usuarios.total;
}

function mostrarProductosMasVendidos(productos) {
    const container = document.getElementById('productosMasVendidos');
    
    if (productos.length === 0) {
        container.innerHTML = '<p class="loading">No hay productos vendidos aún</p>';
        return;
    }

    container.innerHTML = `
        <table>
            <thead>
                <tr>
                    <th>Producto</th>
                    <th>Vendidos</th>
                    <th>Ingresos</th>
                </tr>
            </thead>
            <tbody>
                ${productos.map((p, idx) => `
                    <tr>
                        <td>
                            <div class="product-name">
                                ${p.imagen_producto ? 
                                    `<img src="${p.imagen_producto}" alt="${p.nombre_producto}" class="product-img">` :
                                    '<div class="product-img" style="background: #e5e7eb;"><i class="fas fa-image"></i></div>'
                                }
                                <div class="product-info">
                                    <strong>${p.nombre_producto}</strong>
                                    <small>S/. ${parseFloat(p.precio_producto).toFixed(2)}</small>
                                </div>
                            </div>
                        </td>
                        <td><strong>${p.total_vendido} unidades</strong></td>
                        <td><span style="color: #48bb78; font-weight: 600;">S/. ${parseFloat(p.ingresos_totales).toFixed(2)}</span></td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

function mostrarPedidosRecientes(pedidos) {
    const container = document.getElementById('pedidosRecientes');
    
    if (pedidos.length === 0) {
        container.innerHTML = '<p class="loading">No hay pedidos aún</p>';
        return;
    }

    container.innerHTML = `
        <table>
            <thead>
                <tr>
                    <th>Pedido</th>
                    <th>Cliente</th>
                    <th>Total</th>
                    <th>Estado</th>
                </tr>
            </thead>
            <tbody>
                ${pedidos.map(p => `
                    <tr>
                        <td><strong>#${p.id_pedido.toString().padStart(6, '0')}</strong></td>
                        <td>
                            <div style="font-size: 0.9rem;">
                                <strong>${p.nombre_completo}</strong><br>
                                <small style="color: rgba(0,0,0,0.6);">${p.username_usuario}</small>
                            </div>
                        </td>
                        <td><strong>S/. ${parseFloat(p.total_pedido).toFixed(2)}</strong></td>
                        <td>
                            <span class="badge-status ${getBadgeClass(p.estado_pedido)}">
                                ${p.estado_pedido}
                            </span>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

function getBadgeClass(estado) {
    const states = {
        'Pendiente': 'badge-pending',
        'Procesando': 'badge-processing',
        'Enviado': 'badge-shipped',
        'Entregado': 'badge-delivered'
    };
    return states[estado] || 'badge-pending';
}

function actualizarGraficoVentasMensuales(ventas) {
    const ctx = document.getElementById('ventasMensualesChart');
    
    // Crear datos para los últimos 12 meses
    const labels = [];
    const data = [];
    
    for (let i = 11; i >= 0; i--) {
        const fecha = new Date();
        fecha.setMonth(fecha.getMonth() - i);
        const mes = fecha.toLocaleDateString('es-PE', { month: 'short', year: '2-digit' });
        labels.push(mes);
        
        const venta = ventas.find(v => 
            v.año === fecha.getFullYear() && v.mes === (fecha.getMonth() + 1)
        );
        data.push(venta ? parseFloat(venta.total_ventas) : 0);
    }

    // Destruir gráfico anterior si existe
    if (charts.ventasMensuales) {
        charts.ventasMensuales.destroy();
    }

    charts.ventasMensuales = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Ventas Mensuales (S/.)',
                data: data,
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointRadius: 5,
                pointBackgroundColor: '#667eea',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointHoverRadius: 7
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                filler: { propagate: true }
            },
            scales: {
                y: { beginAtZero: true }
            }
        }
    });
}

function actualizarGraficoCategorias(categorias) {
    const ctx = document.getElementById('categoriesChart');

    // Destruir gráfico anterior si existe
    if (charts.categorias) {
        charts.categorias.destroy();
    }

    const colors = ['#667eea', '#764ba2', '#48bb78', '#fbbf24', '#fc8181'];

    charts.categorias = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: categorias.map(c => c.nombre_categoria || 'Sin categoría'),
            datasets: [{
                data: categorias.map(c => parseFloat(c.ingresos_totales)),
                backgroundColor: colors,
                borderColor: '#fff',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { padding: 15, font: { size: 12 } }
                }
            }
        }
    });
}

function cerrarSesion() {
    if (confirm('¿Estás seguro de que quieres cerrar sesión?')) {
        sessionStorage.removeItem('currentUser');
        window.location.href = 'login.html';
    }
}