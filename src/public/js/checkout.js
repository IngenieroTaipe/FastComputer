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

window.cargarCarrito = cargarCarrito;
window.mostrarInstruccionesPago = mostrarInstruccionesPago;
window.procesarPedido = procesarPedido;
window.mostrarNotificacion = mostrarNotificacion;

// Variables globales
let userId = null;
let carrito = [];
let total = 0;

// Inicializar
document.addEventListener('DOMContentLoaded', function() {
    // Verificar sesión
    const userSession = sessionStorage.getItem('currentUser');
    if (!userSession) {
        mostrarNotificacion('Debes iniciar sesión', 'error');
        setTimeout(() => window.location.href = 'login.html', 1500);
        return;
    }

    const userData = JSON.parse(userSession);
    userId = userData.id;

    cargarCarrito();
    configurarEventos();
});

function configurarEventos() {
    // Cambio de método de pago
    document.querySelectorAll('input[name="metodoPago"]').forEach(radio => {
        radio.addEventListener('change', mostrarInstruccionesPago);
    });

    // Submit del formulario
    document.getElementById('checkoutForm').addEventListener('submit', procesarPedido);
}

async function cargarCarrito() {
    try {
        const response = await fetch(`${SERVER_URL}/api/carrito/${userId}`);
        const data = await response.json();

        if (data.success) {
            carrito = data.carrito;
            total = parseFloat(data.total);

            if (carrito.length === 0) {
                mostrarNotificacion('Tu carrito está vacío', 'error');
                setTimeout(() => window.location.href = 'tienda.html', 1500);
                return;
            }

            mostrarResumen();
        }
    } catch (error) {
        console.error('Error cargando carrito:', error);
        mostrarNotificacion('Error al cargar el carrito', 'error');
    }
}

function mostrarResumen() {
    const summaryItems = document.getElementById('summaryItems');
    
    summaryItems.innerHTML = carrito.map(item => `
        <div class="summary-item">
            <div class="summary-item-img">
                ${item.imagen_producto ? 
                    `<img src="${item.imagen_producto}" alt="${item.nombre_producto}">` :
                    '<i class="fas fa-image"></i>'
                }
            </div>
            <div class="summary-item-info">
                <div class="summary-item-nombre">${item.nombre_producto}</div>
                <div class="summary-item-detalles">
                    <span class="summary-item-cantidad">x${item.cantidad}</span>
                    <span class="summary-item-precio">S/. ${parseFloat(item.subtotal).toFixed(2)}</span>
                </div>
            </div>
        </div>
    `).join('');

    document.getElementById('subtotalSummary').textContent = `S/. ${total.toFixed(2)}`;
    document.getElementById('totalSummary').textContent = `S/. ${total.toFixed(2)}`;
}

function mostrarInstruccionesPago() {
    const metodoPago = document.querySelector('input[name="metodoPago"]:checked')?.value;
    const pagoDetalles = document.getElementById('pagoDetalles');
    const pagoContenido = document.getElementById('pagoContenido');
    const numeroOperacionGroup = document.getElementById('numeroOperacionGroup');
    const numeroOperacion = document.getElementById('numeroOperacion');

    if (!metodoPago) return;

    pagoDetalles.style.display = 'block';

    let contenido = '';
    let requiereOperacion = false;

    switch(metodoPago) {
        case 'Yape':
            contenido = `
                <p><strong>Escanea el código QR o realiza el pago al número:</strong></p>
                <p style="font-size: 1.3rem; font-weight: 700; color: #68d391; margin: 1rem 0;">987 654 321</p>
                <p>1. Abre tu app de Yape</p>
                <p>2. Selecciona "Yapear"</p>
                <p>3. Ingresa el número o escanea el QR</p>
                <p>4. Ingresa el monto: <strong>S/. ${total.toFixed(2)}</strong></p>
                <p>5. Completa el pago y anota el número de operación</p>
            `;
            requiereOperacion = true;
            break;

        case 'Plin':
            contenido = `
                <p><strong>Realiza el pago al número:</strong></p>
                <p style="font-size: 1.3rem; font-weight: 700; color: #68d391; margin: 1rem 0;">987 654 321</p>
                <p>1. Abre tu app de Plin</p>
                <p>2. Selecciona "Enviar dinero"</p>
                <p>3. Ingresa el número</p>
                <p>4. Ingresa el monto: <strong>S/. ${total.toFixed(2)}</strong></p>
                <p>5. Completa el pago y anota el número de operación</p>
            `;
            requiereOperacion = true;
            break;

        case 'Transferencia':
            contenido = `
                <p><strong>Realiza la transferencia a:</strong></p>
                <div class="cuenta-bancaria">
                    <p><strong>Banco:</strong> BCP</p>
                    <p><strong>Cuenta Corriente:</strong> 191-1234567-0-89</p>
                    <p><strong>CCI:</strong> 002-191-001234567089-10</p>
                    <p><strong>Titular:</strong> Business Shop SAC</p>
                    <p><strong>Monto:</strong> <span style="color: #68d391; font-weight: 700;">S/. ${total.toFixed(2)}</span></p>
                </div>
                <p>Después de realizar la transferencia, ingresa el número de operación.</p>
            `;
            requiereOperacion = true;
            break;

        case 'Efectivo':
            contenido = `
                <p>✓ Pagarás en efectivo al momento de recibir tu pedido.</p>
                <p>✓ Asegúrate de tener el monto exacto: <strong>S/. ${total.toFixed(2)}</strong></p>
                <p>✓ El repartidor te entregará tu boleta de venta.</p>
                <p style="margin-top: 1rem; color: #fbbf24;">
                    <i class="fas fa-info-circle"></i>
                    Recuerda: Solo aceptamos billetes y monedas en buen estado.
                </p>
            `;
            requiereOperacion = false;
            break;
    }

    pagoContenido.innerHTML = contenido;
    numeroOperacionGroup.style.display = requiereOperacion ? 'block' : 'none';
    numeroOperacion.required = requiereOperacion;
}

async function procesarPedido(e) {
    e.preventDefault();

    // Validar método de pago seleccionado
    const metodoPago = document.querySelector('input[name="metodoPago"]:checked')?.value;
    if (!metodoPago) {
        mostrarNotificacion('Selecciona un método de pago', 'error');
        return;
    }

    // Obtener datos del formulario
    const datosEnvio = {
        nombreCompleto: document.getElementById('nombreCompleto').value.trim(),
        telefono: document.getElementById('telefono').value.trim(),
        direccion: document.getElementById('direccion').value.trim(),
        ciudad: document.getElementById('ciudad').value.trim(),
        codigoPostal: document.getElementById('codigoPostal').value.trim(),
        referencia: document.getElementById('referencia').value.trim()
    };

    const numeroOperacion = document.getElementById('numeroOperacion').value.trim();

    // Validaciones
    if (!datosEnvio.nombreCompleto || !datosEnvio.telefono || !datosEnvio.direccion || !datosEnvio.ciudad) {
        mostrarNotificacion('Completa todos los campos obligatorios', 'error');
        return;
    }

    // Validar número de operación si es requerido
    if (document.getElementById('numeroOperacion').required && !numeroOperacion) {
        mostrarNotificacion('Ingresa el número de operación', 'error');
        return;
    }

    // Mostrar confirmación
    const confirmacion = confirm(`¿Confirmas tu pedido por un total de S/. ${total.toFixed(2)}?`);
    if (!confirmacion) return;

    // Mostrar loading
    document.getElementById('loadingOverlay').classList.add('active');

    try {
        const response = await fetch(`${SERVER_URL}/api/checkout`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                userId: userId,
                datosEnvio: datosEnvio,
                metodoPago: metodoPago,
                numeroOperacion: numeroOperacion || null,
                items: carrito,
                total: total
            })
        });

        const data = await response.json();

        document.getElementById('loadingOverlay').classList.remove('active');

        if (data.success) {
            // Guardar ID del pedido para la confirmación
            sessionStorage.setItem('ultimoPedidoId', data.pedidoId);
            
            // Redirigir a página de confirmación
            window.location.href = `confirmacion.html?pedido=${data.pedidoId}`;
        } else {
            mostrarNotificacion(data.message || 'Error al procesar el pedido', 'error');
        }
    } catch (error) {
        console.error('Error procesando pedido:', error);
        document.getElementById('loadingOverlay').classList.remove('active');
        mostrarNotificacion('Error al procesar el pedido. Intenta nuevamente.', 'error');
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