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

// =====================
// Helpers globales (loading general)
// =====================
function showLoading() {
    document.body.classList.add('loading');
}
function hideLoading() {
    document.body.classList.remove('loading');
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

// perfil.js - Sistema de gestión de perfil (VERSIÓN CORREGIDA)

class ProfileManager {
    constructor() {
        this.currentUser = null;
        this.originalData = {};
        this.init();
    }

    init() {
        this.checkAuthentication();
        this.setupEventListeners();
        this.loadUserProfile();
    }

    // Verificar autenticación
    checkAuthentication() {
        const savedUser = sessionStorage.getItem('currentUser');
        
        if (!savedUser) {
            console.log('No hay usuario en sesión, redirigiendo...');
            window.location.href = 'login.html';
            return;
        }

        try {
            this.currentUser = JSON.parse(savedUser);
            console.log('Usuario cargado:', this.currentUser);
            
            // Actualizar header inmediatamente
            this.updateHeader();
        } catch (error) {
            console.error('Error al leer usuario:', error);
            sessionStorage.removeItem('currentUser');
            window.location.href = 'login.html';
        }
    }

    // Actualizar información del header
    updateHeader() {
        const userNameEl = document.getElementById('userName');
        const userStatusEl = document.getElementById('userStatus');
        const userAvatarEl = document.getElementById('userAvatar');

        if (userNameEl && this.currentUser) {
            userNameEl.textContent = this.currentUser.username || 'Usuario';
        }

        if (userStatusEl) {
            userStatusEl.textContent = 'En línea';
        }

        if (userAvatarEl && this.currentUser && this.currentUser.username) {
            const initial = this.currentUser.username.charAt(0).toUpperCase();
            userAvatarEl.innerHTML = `<span style="font-size: 1.2rem; font-weight: bold;">${initial}</span>`;
        }
    }

    // Configurar event listeners
    setupEventListeners() {
        // Navegación entre tabs
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                this.switchTab(item.dataset.tab);
            });
        });

        // Formulario de perfil
        const profileForm = document.getElementById('profileForm');
        if (profileForm) {
            profileForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.updateProfile();
            });
        }

        // Formulario de contraseña
        const passwordForm = document.getElementById('passwordForm');
        if (passwordForm) {
            passwordForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.changePassword();
            });
        }

        // Toggle de contraseñas
        document.querySelectorAll('.toggle-password').forEach(btn => {
            btn.addEventListener('click', () => {
                this.togglePasswordVisibility(btn);
            });
        });

        // Validación de contraseña en tiempo real
        const newPasswordInput = document.getElementById('newPassword');
        const confirmPasswordInput = document.getElementById('confirmNewPassword');

        if (newPasswordInput) {
            newPasswordInput.addEventListener('input', () => {
                this.checkPasswordStrength(newPasswordInput.value);
            });
        }

        if (confirmPasswordInput) {
            confirmPasswordInput.addEventListener('input', () => {
                this.checkPasswordMatch();
            });
        }

        if (newPasswordInput) {
            newPasswordInput.addEventListener('input', () => {
                this.checkPasswordMatch();
            });
        }

        // Botón de cerrar sesión
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                this.logout();
            });
        }
    }

    // Cargar perfil del usuario
    async loadUserProfile() {
        if (!this.currentUser || !this.currentUser.id) {
            console.log('No hay ID de usuario, usando datos de sesión');
            this.populateFormWithSessionData();
            return;
        }

        try {
            console.log('Cargando perfil del usuario ID:', this.currentUser.id);
            this.showLoading('profileForm');
            
            const response = await fetch(`${SERVER_URL}/api/profile/${this.currentUser.id}`);
            const data = await response.json();

            console.log('Respuesta del servidor:', data);

            if (data.success && data.user) {
                this.populateForm(data.user);
                this.originalData = { ...data.user };
            } else {
                console.error('Error en respuesta:', data.message);
                this.showMessage('Error', data.message || 'Error al cargar perfil', 'error');
                // Fallback a datos de sesión
                this.populateFormWithSessionData();
            }
        } catch (error) {
            console.error('Error cargando perfil:', error);
            this.showMessage('Error', 'No se pudo conectar con el servidor', 'error');
            // Fallback a datos de sesión
            this.populateFormWithSessionData();
        } finally {
            this.hideLoading('profileForm');
        }
    }

    // Poblar formulario con datos del usuario
    populateForm(userData) {
        console.log('Poblando formulario con:', userData);

        const usernameInput = document.getElementById('username');
        const emailInput = document.getElementById('email');
        const telefonoInput = document.getElementById('telefono');
        const nombreInput = document.getElementById('nombre');
        const apellidoInput = document.getElementById('apellido');
        const fechaCreacionEl = document.getElementById('fechaCreacion');
        const fechaActualizacionEl = document.getElementById('fechaActualizacion');
        const accountCreatedTimeEl = document.getElementById('accountCreatedTime');

        if (usernameInput) usernameInput.value = userData.username || '';
        if (emailInput) emailInput.value = userData.email || '';
        if (telefonoInput) telefonoInput.value = userData.telefono || '';
        if (nombreInput) nombreInput.value = userData.nombre || '';
        if (apellidoInput) apellidoInput.value = userData.apellido || '';

        if (fechaCreacionEl && userData.fechaCreacion) {
            fechaCreacionEl.textContent = this.formatDate(userData.fechaCreacion);
        }

        if (fechaActualizacionEl && userData.fechaActualizacion) {
            fechaActualizacionEl.textContent = this.formatDate(userData.fechaActualizacion);
        }

        if (accountCreatedTimeEl && userData.fechaCreacion) {
            accountCreatedTimeEl.textContent = this.getTimeAgo(userData.fechaCreacion);
        }
    }

    // Poblar con datos de sesión (fallback)
    populateFormWithSessionData() {
        console.log('Usando datos de sesión');
        
        if (!this.currentUser) return;

        const usernameInput = document.getElementById('username');
        const emailInput = document.getElementById('email');

        if (usernameInput) usernameInput.value = this.currentUser.username || '';
        if (emailInput) emailInput.value = this.currentUser.email || '';

        if (this.currentUser.loginTime) {
            const fechaCreacionEl = document.getElementById('fechaCreacion');
            const accountCreatedTimeEl = document.getElementById('accountCreatedTime');
            
            if (fechaCreacionEl) {
                fechaCreacionEl.textContent = this.formatDate(this.currentUser.loginTime);
            }
            if (accountCreatedTimeEl) {
                accountCreatedTimeEl.textContent = this.getTimeAgo(this.currentUser.loginTime);
            }
        }
    }

    // Actualizar perfil
    async updateProfile() {
        const emailInput = document.getElementById('email');
        const telefonoInput = document.getElementById('telefono');
        const nombreInput = document.getElementById('nombre');
        const apellidoInput = document.getElementById('apellido');

        const profileData = {
            email: emailInput ? emailInput.value : '',
            telefono: telefonoInput ? telefonoInput.value : '',
            nombre: nombreInput ? nombreInput.value : '',
            apellido: apellidoInput ? apellidoInput.value : ''
        };

        console.log('Datos a actualizar:', profileData);

        if (!this.currentUser || !this.currentUser.id) {
            this.showMessage('Error', 'No se pudo identificar al usuario', 'error');
            return;
        }

        try {
            this.showLoading('profileForm');

            const response = await fetch(`${SERVER_URL}/api/profile/${this.currentUser.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(profileData)
            });

            const data = await response.json();
            console.log('Respuesta actualización:', data);

            if (data.success) {
                this.showMessage('Éxito', 'Perfil actualizado correctamente', 'success');
                
                // Actualizar datos de sesión
                this.currentUser = { ...this.currentUser, ...profileData };
                sessionStorage.setItem('currentUser', JSON.stringify(this.currentUser));
                
                this.originalData = { ...this.originalData, ...profileData };
            } else {
                this.showMessage('Error', data.message || 'Error al actualizar perfil', 'error');
            }
        } catch (error) {
            console.error('Error actualizando perfil:', error);
            this.showMessage('Error', 'No se pudo conectar con el servidor', 'error');
        } finally {
            this.hideLoading('profileForm');
        }
    }

    // Cambiar contraseña
    async changePassword() {
        const currentPasswordInput = document.getElementById('currentPassword');
        const newPasswordInput = document.getElementById('newPassword');
        const confirmPasswordInput = document.getElementById('confirmNewPassword');

        const currentPassword = currentPasswordInput ? currentPasswordInput.value : '';
        const newPassword = newPasswordInput ? newPasswordInput.value : '';
        const confirmPassword = confirmPasswordInput ? confirmPasswordInput.value : '';

        // Validaciones
        if (!currentPassword || !newPassword || !confirmPassword) {
            this.showMessage('Error', 'Todos los campos son obligatorios', 'error');
            return;
        }

        if (newPassword !== confirmPassword) {
            this.showMessage('Error', 'Las contraseñas no coinciden', 'error');
            return;
        }

        if (newPassword.length < 6) {
            this.showMessage('Error', 'La contraseña debe tener al menos 6 caracteres', 'error');
            return;
        }

        if (!this.currentUser || !this.currentUser.id) {
            this.showMessage('Error', 'No se pudo identificar al usuario', 'error');
            return;
        }

        try {
            this.showLoading('passwordForm');

            const response = await fetch(`${SERVER_URL}/api/profile/${this.currentUser.id}/password`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    currentPassword,
                    newPassword,
                    confirmPassword
                })
            });

            const data = await response.json();

            if (data.success) {
                this.showMessage('Éxito', 'Contraseña actualizada correctamente', 'success');
                const passwordForm = document.getElementById('passwordForm');
                if (passwordForm) passwordForm.reset();
                this.resetPasswordIndicators();
            } else {
                this.showMessage('Error', data.message || 'Error al cambiar contraseña', 'error');
            }
        } catch (error) {
            console.error('Error cambiando contraseña:', error);
            this.showMessage('Error', 'No se pudo conectar con el servidor', 'error');
        } finally {
            this.hideLoading('passwordForm');
        }
    }

    // Cambiar entre tabs
    switchTab(tabName) {
        // Actualizar navegación
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        const activeTab = document.querySelector(`[data-tab="${tabName}"]`);
        if (activeTab) activeTab.classList.add('active');

        // Actualizar contenido
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        const activeContent = document.getElementById(tabName);
        if (activeContent) activeContent.classList.add('active');
    }

    // Toggle visibilidad de contraseña
    togglePasswordVisibility(button) {
        const targetId = button.dataset.target;
        const input = document.getElementById(targetId);
        const icon = button.querySelector('i');

        if (!input || !icon) return;

        if (input.type === 'password') {
            input.type = 'text';
            icon.classList.remove('fa-eye');
            icon.classList.add('fa-eye-slash');
        } else {
            input.type = 'password';
            icon.classList.remove('fa-eye-slash');
            icon.classList.add('fa-eye');
        }
    }

    // Verificar fortaleza de contraseña
    checkPasswordStrength(password) {
        const strengthFill = document.getElementById('passwordStrengthFill');
        const strengthText = document.getElementById('passwordStrengthText');

        if (!strengthFill || !strengthText) return;

        if (!password) {
            strengthFill.className = 'strength-fill';
            strengthText.textContent = 'Ingresa una contraseña';
            return;
        }

        let strength = 0;
        
        if (password.length >= 8) strength++;
        if (/[a-z]/.test(password)) strength++;
        if (/[A-Z]/.test(password)) strength++;
        if (/\d/.test(password)) strength++;
        if (/[^a-zA-Z\d]/.test(password)) strength++;

        strengthFill.className = 'strength-fill';
        
        if (strength <= 1) {
            strengthFill.classList.add('weak');
            strengthText.textContent = 'Contraseña débil';
        } else if (strength === 2) {
            strengthFill.classList.add('medium');
            strengthText.textContent = 'Contraseña regular';
        } else if (strength === 3) {
            strengthFill.classList.add('strong');
            strengthText.textContent = 'Contraseña fuerte';
        } else {
            strengthFill.classList.add('very-strong');
            strengthText.textContent = 'Contraseña muy fuerte';
        }
    }

    // Verificar coincidencia de contraseñas
    checkPasswordMatch() {
        const newPassword = document.getElementById('newPassword');
        const confirmPassword = document.getElementById('confirmNewPassword');
        const indicator = document.getElementById('passwordMatchIndicator');

        if (!newPassword || !confirmPassword || !indicator) return;

        const newPass = newPassword.value;
        const confirmPass = confirmPassword.value;

        if (!newPass || !confirmPass) {
            indicator.textContent = '';
            indicator.className = 'password-match';
            return;
        }

        if (newPass === confirmPass) {
            indicator.textContent = '✓ Las contraseñas coinciden';
            indicator.className = 'password-match match';
        } else {
            indicator.textContent = '✗ Las contraseñas no coinciden';
            indicator.className = 'password-match no-match';
        }
    }

    // Resetear indicadores de contraseña
    resetPasswordIndicators() {
        const strengthFill = document.getElementById('passwordStrengthFill');
        const strengthText = document.getElementById('passwordStrengthText');
        const matchIndicator = document.getElementById('passwordMatchIndicator');

        if (strengthFill) strengthFill.className = 'strength-fill';
        if (strengthText) strengthText.textContent = 'Ingresa una contraseña';
        if (matchIndicator) {
            matchIndicator.textContent = '';
            matchIndicator.className = 'password-match';
        }
    }

    // Cerrar sesión
    logout() {
        if (confirm('¿Estás seguro de que deseas cerrar sesión?')) {
            sessionStorage.removeItem('currentUser');
            window.location.href = 'login.html';
        }
    }

    // Mostrar loading
    showLoading(formId) {
        const form = document.getElementById(formId);
        if (form) form.classList.add('loading');
    }

    // Ocultar loading
    hideLoading(formId) {
        const form = document.getElementById(formId);
        if (form) form.classList.remove('loading');
    }

    // Mostrar mensaje
    showMessage(title, body, type = 'success') {
        const messageOverlay = document.getElementById('message');
        const messageTitle = document.getElementById('messageTitle');
        const messageBody = document.getElementById('messageBody');
        const messageIcon = messageOverlay.querySelector('.message-icon');

        if (!messageOverlay || !messageTitle || !messageBody || !messageIcon) return;

        messageTitle.textContent = title;
        messageBody.textContent = body;
        
        messageIcon.className = `message-icon ${type}`;
        const iconElement = messageIcon.querySelector('i');
        
        if (iconElement) {
            switch(type) {
                case 'success':
                    iconElement.className = 'fas fa-check-circle';
                    break;
                case 'error':
                    iconElement.className = 'fas fa-exclamation-circle';
                    break;
                case 'warning':
                    iconElement.className = 'fas fa-exclamation-triangle';
                    break;
                default:
                    iconElement.className = 'fas fa-info-circle';
            }
        }

        messageOverlay.classList.add('show');
        
        if (type === 'success') {
            setTimeout(() => {
                this.hideMessage();
            }, 5000);
        }
    }

    // Ocultar mensaje
    hideMessage() {
        const messageOverlay = document.getElementById('message');
        if (messageOverlay) {
            messageOverlay.classList.remove('show');
        }
    }

    // Formatear fecha
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('es-PE', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    // Obtener tiempo transcurrido
    getTimeAgo(dateString) {
        const now = new Date();
        const date = new Date(dateString);
        const diffInMs = now - date;
        
        const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
        const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
        const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
        
        if (diffInMinutes < 60) {
            return `Hace ${diffInMinutes} minuto${diffInMinutes !== 1 ? 's' : ''}`;
        } else if (diffInHours < 24) {
            return `Hace ${diffInHours} hora${diffInHours !== 1 ? 's' : ''}`;
        } else if (diffInDays < 30) {
            return `Hace ${diffInDays} día${diffInDays !== 1 ? 's' : ''}`;
        } else {
            return this.formatDate(dateString);
        }
    }
}

// Función global para cerrar mensajes
function hideMessage() {
    const messageOverlay = document.getElementById('message');
    if (messageOverlay) {
        messageOverlay.classList.remove('show');
    }
}

// Función global para resetear formulario
function resetForm() {
    if (window.profileManager) {
        window.profileManager.loadUserProfile();
    }
}

// Instanciar el manager de perfil cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    console.log('Inicializando ProfileManager...');
    window.profileManager = new ProfileManager();
});