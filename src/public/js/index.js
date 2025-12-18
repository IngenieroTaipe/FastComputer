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

// =====================
// Funciones locales
// =====================
window.currentUser = currentUser; // Hacer accesible globalmente
window.logout = logout;
window.showNotification = showNotification;
window.showLoading = showLoading;
window.hideLoading = hideLoading;

function setupEventListeners() {
  const logoutBtn = document.getElementById('logoutBtn');
  const userInfo = document.getElementById('userInfo');
  const browseCatalog = document.getElementById('browseCatalog');
  const viewOrders = document.getElementById('viewOrders');
  const customerSupport = document.getElementById('customerSupport');
  const viewProfile = document.getElementById('viewProfile');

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

// Define el nombre de usuario de tu administrador aquí
    const ADMIN_USERNAME = 'Administrador'; // Cambia esto según tu configuración

    if (browseCatalog)
        browseCatalog.addEventListener('click', e => {
            e.preventDefault();
            
            let targetPage = '../tienda.html'; // Default para clientes y no logeados
            
            // 💡 VERIFICACIÓN POR NOMBRE DE USUARIO (SOLUCIÓN TEMPORAL)
            // Comprueba si el usuario está logeado y si su username coincide con el de admin.
            if (currentUser && currentUser.username === ADMIN_USERNAME) {
                targetPage = '../catalogo.html'; // Si es 'admin', va al catálogo
                showNotification(`Redirigiendo a Administración...`, 'info');
            } else {
                 showNotification(`Redirigiendo a la Tienda...`, 'info');
            }
            
            showLoading();
            setTimeout(() => {
                window.location.href = targetPage;
            }, 400);
        });
// ...


  if (viewOrders)
    viewOrders.addEventListener('click', e => {
      e.preventDefault();
      showNotification('Abriendo pedidos...', 'info');
      window.location.href = '../pedidos.html';
    });

  if (customerSupport)
    customerSupport.addEventListener('click', e => {
      e.preventDefault();
      showNotification('Soporte técnico próximamente', 'info');
    });

  if (viewProfile)
    viewProfile.addEventListener('click', e => {
      e.preventDefault();
      showNotification('Configuración de perfil', 'info');
      window.location.href = '../perfil.html';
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

  switch (type) {
    case 'success':
      notification.style.background = 'rgba(72,187,120,0.9)';
      break;
    case 'error':
      notification.style.background = 'rgba(245,101,101,0.9)';
      break;
    default:
      notification.style.background = 'rgba(102,126,234,0.9)';
  }

  notification.textContent = message;
  document.body.appendChild(notification);

  setTimeout(() => (notification.style.transform = 'translateX(0)'), 100);
  setTimeout(() => {
    notification.style.transform = 'translateX(100%)';
    setTimeout(() => document.body.removeChild(notification), 300);
  }, 3000);
}
