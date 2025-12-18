document.addEventListener('DOMContentLoaded', function() {
    // Referencias a elementos
    const registerForm = document.getElementById('registerForm');
    const togglePassword = document.getElementById('togglePassword');
    const toggleConfirmPassword = document.getElementById('toggleConfirmPassword');
    const passwordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirmPassword');
    const messageDiv = document.getElementById('message');
    const usernameInput = document.getElementById('username');
    const emailInput = document.getElementById('email');

// 💡 VARIABLE CLAVE: Define el puerto de tu servidor Node.js
const SERVER_URL = 'http://localhost:3000'; 
        //const SERVER_URL = 'https://3311b9e8e567.ngrok-free.app'; 


    // Toggle para mostrar/ocultar contraseña
setupPasswordToggle(togglePassword, passwordInput);
setupPasswordToggle(toggleConfirmPassword, confirmPasswordInput);

    // Función para mostrar mensajes
    function showMessage(text, type) {
        messageDiv.textContent = text;
        messageDiv.className = `message ${type}`;
        messageDiv.style.display = 'block';
        
        setTimeout(() => {
            messageDiv.style.display = 'none';
        }, 5000);
    }

    // Verificador de fuerza de contraseña
    passwordInput.addEventListener('input', function() {
        const password = this.value;
        const strengthFill = document.getElementById('strengthFill');
        const strengthText = document.getElementById('strengthText');
        
        const strength = calculatePasswordStrength(password);
        
        strengthFill.className = 'strength-fill';
        
        if (password.length === 0) {
            strengthText.textContent = 'Ingresa una contraseña';
            return;
        }
        
        if (strength.score === 0) {
            strengthFill.classList.add('strength-weak');
            strengthText.textContent = 'Muy débil';
            strengthText.style.color = '#fc8181';
        } else if (strength.score === 1) {
            strengthFill.classList.add('strength-fair');
            strengthText.textContent = 'Débil';
            strengthText.style.color = '#f6ad55';
        } else if (strength.score === 2) {
            strengthFill.classList.add('strength-good');
            strengthText.textContent = 'Buena';
            strengthText.style.color = '#68d391';
        } else {
            strengthFill.classList.add('strength-strong');
            strengthText.textContent = 'Excelente';
            strengthText.style.color = '#48bb78';
        }
        
        checkPasswordMatch();
    });

    // Verificar coincidencia de contraseñas
    confirmPasswordInput.addEventListener('input', checkPasswordMatch);

    function checkPasswordMatch() {
        const password = passwordInput.value;
        const confirmPassword = confirmPasswordInput.value;
        const matchDiv = document.getElementById('passwordMatch');
        
        if (confirmPassword.length === 0) {
            matchDiv.textContent = '';
            return;
        }
        
        if (password === confirmPassword) {
            matchDiv.textContent = '✓ Las contraseñas coinciden';
            matchDiv.style.color = '#68d391';
            matchDiv.style.fontSize = '0.8rem';
            matchDiv.style.marginTop = '0.5rem';
        } else {
            matchDiv.textContent = '✗ Las contraseñas no coinciden';
            matchDiv.style.color = '#fc8181';
            matchDiv.style.fontSize = '0.8rem';
            matchDiv.style.marginTop = '0.5rem';
        }
    }

    // Verificar disponibilidad de username
    usernameTimeout = setTimeout(async () => {
    try {
        const response = await fetch(`${SERVER_URL}/api/check-username`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: username })
        });

        const data = await response.json();
        const isAvailable = data.available; // Usamos el campo 'available' del backend

        if (isAvailable) {
            statusDiv.textContent = '✓ Usuario disponible';
            statusDiv.style.color = '#68d391';
        } else {
            statusDiv.textContent = '✗ Usuario no disponible';
            statusDiv.style.color = '#fc8181';
        }

    } catch (error) {
        console.error('Error verificando usuario:', error);
        statusDiv.textContent = 'Error de conexión';
        statusDiv.style.color = '#fc8181';
    }
    }, 700);

    // Manejar envío del formulario
registerForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    // Obtener datos del formulario
    const formData = {
        firstName: document.getElementById('firstName').value.trim(),
        lastName: document.getElementById('lastName').value.trim(),
        email: document.getElementById('email').value.trim(),
        telefono: document.getElementById('telefono').value.trim(), // Añadido
        username: document.getElementById('username').value.trim(),
        password: document.getElementById('password').value,
        confirmPassword: document.getElementById('confirmPassword').value,
        acceptTerms: document.getElementById('acceptTerms') ? document.getElementById('acceptTerms').checked : false, // Modificado
        newsletter: document.getElementById('newsletter') ? document.getElementById('newsletter').checked : false // Modificado
    };

    // Validaciones
    if (!validateForm(formData)) return;

    const submitBtn = document.querySelector('.login-btn');
    const originalText = submitBtn.innerHTML;
    
    submitBtn.innerHTML = `
        <i class="fas fa-spinner fa-spin"></i>
        <span>Creando cuenta...</span>
    `;
    submitBtn.disabled = true;

    try {
        const response = await fetch(`${SERVER_URL}/api/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username: formData.username,
                password: formData.password,
                email: formData.email,
                telefono: formData.telefono, // Añadido
                nombre: formData.firstName,  // Añadido
                apellido: formData.lastName  // Añadido
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showMessage('¡Cuenta creada exitosamente! Redirigiendo al login...', 'success');
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 2000);
        } else {
            showMessage(data.message || 'Error al crear la cuenta', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showMessage('Error de conexión. Intenta nuevamente.', 'error');
    } finally {
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
});

    // Función de validación
function validateForm(data) {
    if (!data.email || !isValidEmail(data.email))    {
        showMessage('Ingresa un email válido', 'error');
        return false;
    }

if (!data.telefono || !isValidTelefono(data.telefono)) {
    showMessage('Ingresa un número de teléfono válido (9 dígitos numéricos)', 'error');
    return false;
}

    if (!data.username || data.username.length < 3) {
        showMessage('El usuario debe tener al menos 3 caracteres', 'error');
        return false;
    }

    if (!data.password || data.password.length < 6) {
        showMessage('La contraseña debe tener al menos 6 caracteres', 'error');
        return false;
    }

    if (data.password !== data.confirmPassword) {
        showMessage('Las contraseñas no coinciden', 'error');
        return false;
    }

        return true;
    }

    // Verificar que todos los elementos requeridos existan
if (!registerForm) {
    console.error('No se encontró el formulario con id registerForm');
    return;
}

if (!togglePassword || !passwordInput || !confirmPasswordInput) {
    console.error('Faltan elementos requeridos en el formulario');
    return;
}
    // Funciones auxiliares
    function calculatePasswordStrength(password) {
        let score = 0;
        
        if (password.length >= 8) score++;
        if (/[a-z]/.test(password)) score++;
        if (/[A-Z]/.test(password)) score++;
        if (/[0-9]/.test(password)) score++;
        if (/[^A-Za-z0-9]/.test(password)) score++;
        
        return { score: Math.min(score, 3) };
    }

    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    // Crear partículas de fondo
    createParticles();
});

// Funciones para términos y privacidad
function openTerms() {
    alert('Aquí se abrirían los Términos y Condiciones');
}

function openPrivacy() {
    alert('Aquí se abriría la Política de Privacidad');
}

// Función para crear partículas (reutilizada del login)
function createParticles() {
    const particlesContainer = document.createElement('div');
    particlesContainer.className = 'particles-container';
    particlesContainer.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: 1;
    `;
    
    document.body.appendChild(particlesContainer);
    
    for (let i = 0; i < 15; i++) {
        createParticle(particlesContainer);
    }
}

function createParticle(container) {
    const particle = document.createElement('div');
    particle.style.cssText = `
        position: absolute;
        width: 3px;
        height: 3px;
        background: rgba(102, 126, 234, 0.2);
        border-radius: 50%;
        pointer-events: none;
    `;
    
    particle.style.left = Math.random() * 100 + '%';
    particle.style.top = Math.random() * 100 + '%';
    
    container.appendChild(particle);
    animateParticle(particle);
}

function animateParticle(particle) {
    const duration = 4000 + Math.random() * 3000;
    const initialX = parseFloat(particle.style.left);
    const initialY = parseFloat(particle.style.top);
    
    const targetX = Math.random() * 100;
    const targetY = Math.random() * 100;
    
    particle.animate([
        { 
            left: initialX + '%', 
            top: initialY + '%',
            opacity: 0.2 
        },
        { 
            left: targetX + '%', 
            top: targetY + '%',
            opacity: 0 
        }
    ], {
        duration: duration,
        easing: 'ease-out'
    }).onfinish = () => {
        particle.style.left = Math.random() * 100 + '%';
        particle.style.top = Math.random() * 100 + '%';
        animateParticle(particle);
    };
}

function isValidTelefono(telefono) {
    // Ejemplo: 9 dígitos numéricos exactos
    return /^\d{9}$/.test(telefono); 
}

function setupPasswordToggle(toggleElement, passwordElement) {
    toggleElement.addEventListener('click', function() {
        const type = passwordElement.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordElement.setAttribute('type', type);
        
        const icon = this.querySelector('i');
        icon.classList.toggle('fa-eye');
        icon.classList.toggle('fa-eye-slash');
    });
}