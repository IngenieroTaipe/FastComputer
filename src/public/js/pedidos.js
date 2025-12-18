// pedidos.js - Sistema de gestión de pedidos del usuario

class PedidosManager {
    constructor() {
        this.currentUser = null;
        this.pedidos = [];
        this.pedidosFiltrados = [];
        this.SERVER_URL = 'http://localhost:3000'; 
        this.init();
    }
            
    init() {
        this.checkAuthentication();
        this.setupEventListeners();
        this.cargarPedidos();
    }

    // =====================
    // Autenticación
    // =====================
    checkAuthentication() {
        const savedUser = sessionStorage.getItem('currentUser');

        if (!savedUser) {
            console.log('No hay usuario en sesión');
            window.location.href = 'login.html';
            return;
        }

        try {
            this.currentUser = JSON.parse(savedUser);
            console.log('Usuario cargado:', this.currentUser);
            this.updateUserInterface();
        } catch (error) {
            console.error('Error al leer usuario:', error);
            sessionStorage.removeItem('currentUser');
            window.location.href = 'login.html';
        }
    }

    updateUserInterface() {
        const userNameEl = document.getElementById('userName');
        const userAvatarEl = document.getElementById('userAvatar');

        if (userNameEl && this.currentUser) {
            userNameEl.textContent = this.currentUser.username || 'Usuario';
        }

        if (userAvatarEl && this.currentUser && this.currentUser.username) {
            const initial = this.currentUser.username.charAt(0).toUpperCase();
            userAvatarEl.innerHTML = `<span style="font-size: 1.2rem; font-weight: bold;">${initial}</span>`;
        }
    }

    // =====================
    // Eventos
    // =====================
    setupEventListeners() {
        const estadoFilter = document.getElementById('estadoFilter');
        if (estadoFilter) {
            estadoFilter.addEventListener('change', () => this.aplicarFiltros());
        }

        const ordenFilter = document.getElementById('ordenFilter');
        if (ordenFilter) {
            ordenFilter.addEventListener('change', () => this.ordenarPedidos());
        }

        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => this.logout());
        }
    }

    // =====================
    // Cargar pedidos
    // =====================
    async cargarPedidos() {
        if (!this.currentUser || !this.currentUser.id) {
            console.error('No hay ID de usuario');
            this.mostrarEmptyState();
            return;
        }

        try {
            this.showLoading();

            console.log('Cargando pedidos del usuario:', this.currentUser.id);
            const response = await fetch(`${this.SERVER_URL}/api/pedidos/usuario/${this.currentUser.id}`);

            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

            const data = await response.json();
            console.log('Respuesta del servidor:', data);

            if (data.success) {
                this.pedidos = data.pedidos || [];
                this.pedidosFiltrados = [...this.pedidos];

                if (this.pedidos.length === 0) {
                    this.mostrarEmptyState();
                } else {
                    this.renderizarPedidos();
                }
            } else {
                console.error('Error en respuesta:', data.message);
                this.mostrarEmptyState();
            }
        } catch (error) {
            console.error('Error cargando pedidos:', error);
            this.mostrarError('No se pudieron cargar los pedidos');
            this.mostrarEmptyState();
        } finally {
            this.hideLoading();
        }
    }

    // =====================
    // Renderizado
    // =====================
    renderizarPedidos() {
        const pedidosList = document.getElementById('pedidosList');
        const emptyState = document.getElementById('emptyState');

        if (!pedidosList) return;

        if (this.pedidosFiltrados.length === 0) {
            pedidosList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-filter"></i>
                    <h3>No hay pedidos con estos filtros</h3>
                    <p>Prueba con otros criterios de búsqueda</p>
                </div>
            `;
            return;
        }

        if (emptyState) emptyState.style.display = 'none';

        pedidosList.innerHTML = this.pedidosFiltrados.map(pedido =>
            this.crearPedidoCard(pedido)
        ).join('');

        this.attachPedidoEventListeners();
    }

    crearPedidoCard(pedido) {
        const estadoClass = this.getEstadoClass(pedido.estado_pedido);
        const fechaFormateada = this.formatearFecha(pedido.fecha_pedido);

        return `
            <div class="pedido-card" data-pedido-id="${pedido.id_pedido}">
                <div class="pedido-header">
                    <div>
                        <div class="pedido-numero">Pedido #${pedido.id_pedido.toString().padStart(6, '0')}</div>
                        <div class="pedido-fecha">${fechaFormateada}</div>
                    </div>
                    <div class="pedido-estado ${estadoClass}">
                        <i class="fas ${this.getEstadoIcon(pedido.estado_pedido)}"></i>
                        ${pedido.estado_pedido}
                    </div>
                </div>

                <div class="pedido-body">
                    <p><strong>Total:</strong> S/. ${parseFloat(pedido.total_pedido).toFixed(2)}</p>
                    <p><strong>Método de pago:</strong> ${pedido.metodo_pago}</p>
                </div>

                <div class="pedido-footer">
                    <button class="btn-ver-detalle" data-id="${pedido.id_pedido}">
                        <i class="fas fa-eye"></i> Ver Detalle
                    </button>
                </div>
            </div>
        `;
    }

    attachPedidoEventListeners() {
        document.querySelectorAll('.btn-ver-detalle').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                window.location.href = `confirmacion.html?pedido=${id}`;
            });
        });
    }

    // =====================
    // Utilidades
    // =====================
    getEstadoClass(estado) {
        switch (estado.toLowerCase()) {
            case 'procesando': return 'estado-procesando';
            case 'en camino': return 'estado-camino';
            case 'entregado': return 'estado-entregado';
            default: return 'estado-pendiente';
        }
    }

    getEstadoIcon(estado) {
        switch (estado.toLowerCase()) {
            case 'procesando': return 'fa-clock';
            case 'en camino': return 'fa-truck';
            case 'entregado': return 'fa-check-circle';
            default: return 'fa-hourglass-half';
        }
    }

    formatearFecha(fechaStr) {
        const fecha = new Date(fechaStr);
        return fecha.toLocaleDateString('es-PE', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    showLoading() {
        const loading = document.getElementById('loading');
        if (loading) loading.style.display = 'flex';
    }

    hideLoading() {
        const loading = document.getElementById('loading');
        if (loading) loading.style.display = 'none';
    }

    mostrarEmptyState() {
        const pedidosList = document.getElementById('pedidosList');
        if (pedidosList) {
            pedidosList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-box-open"></i>
                    <h3>No tienes pedidos aún</h3>
                    <p>Cuando realices compras, aparecerán aquí.</p>
                    <button onclick="window.location.href='tienda.html'" class="btn-primary">
                        <i class="fas fa-shopping-cart"></i> Ir a la tienda
                    </button>
                </div>
            `;
        }
    }

    mostrarError(msg) {
        alert(msg);
    }

    logout() {
        sessionStorage.removeItem('currentUser');
        window.location.href = 'login.html';
    }
}

// Inicializar cuando cargue el DOM
document.addEventListener('DOMContentLoaded', () => {
    new PedidosManager();
});
