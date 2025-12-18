document.addEventListener('DOMContentLoaded', function() {
    // Referencias a elementos
    const loginForm = document.getElementById('loginForm');
    const togglePassword = document.getElementById('togglePassword');
    const passwordInput = document.getElementById('password');
    const messageDiv = document.getElementById('message');
    const signupLink = document.getElementById('signupLink');

    // 💡 VARIABLE CLAVE: Define el puerto de tu servidor Node.js
        const SERVER_URL = 'http://localhost:3000'; 
        //const SERVER_URL = 'https://3311b9e8e567.ngrok-free.app'; 



    // Toggle para mostrar/ocultar contraseña
    togglePassword.addEventListener('click', function() {
        const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordInput.setAttribute('type', type);
        
        // Cambiar icono
        const icon = this.querySelector('i');
        icon.classList.toggle('fa-eye');
        icon.classList.toggle('fa-eye-slash');
    });

    // Animación de enfoque en inputs
    const inputs = document.querySelectorAll('.form-group input');
    inputs.forEach(input => {
        // Efecto de enfoque
        input.addEventListener('focus', function() {
            this.parentElement.classList.add('focused');
        });

        input.addEventListener('blur', function() {
            if (this.value === '') {
                this.parentElement.classList.remove('focused');
            }
        });

        // Auto-completar efecto
        if (input.value !== '') {
            input.parentElement.classList.add('focused');
        }
    });

    // Función para mostrar mensajes
    function showMessage(text, type) {
        messageDiv.textContent = text;
        messageDiv.className = `message ${type}`;
        messageDiv.style.display = 'block';
        
        // Auto-ocultar después de 5 segundos
        setTimeout(() => {
            hideMessage();
        }, 5000);
    }

    // Función para ocultar mensajes
    function hideMessage() {
        messageDiv.style.display = 'none';
        messageDiv.className = 'message';
    }

    // Validación en tiempo real
    const usernameInput = document.getElementById('username');
    
    usernameInput.addEventListener('input', function() {
        const value = this.value.trim();
        if (value.length > 0 && value.length < 3) {
            this.style.borderColor = '#fc8181';
        } else if (value.length >= 3) {
            this.style.borderColor = '#68d391';
        } else {
            this.style.borderColor = 'rgba(255, 255, 255, 0.2)';
        }
    });

    passwordInput.addEventListener('input', function() {
        const value = this.value;
        if (value.length > 0 && value.length < 4) {
            this.style.borderColor = '#fc8181';
        } else if (value.length >= 4) {
            this.style.borderColor = '#68d391';
        } else {
            this.style.borderColor = 'rgba(255, 255, 255, 0.2)';
        }
    });

    // Manejar envío del formulario
    loginForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;
        const submitBtn = document.querySelector('.login-btn');
        
        // Validaciones básicas
        if (!username) {
            showMessage('Por favor ingresa tu usuario', 'error');
            document.getElementById('username').focus();
            return;
        }

        if (!password) {
            showMessage('Por favor ingresa tu contraseña', 'error');
            document.getElementById('password').focus();
            return;
        }

        if (username.length < 3) {
            showMessage('El usuario debe tener al menos 3 caracteres', 'error');
            return;
        }

        // Mostrar estado de carga
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = `
            <i class="fas fa-spinner fa-spin"></i>
            <span>Iniciando sesión...</span>
        `;
        submitBtn.disabled = true;

        try {
            // Realizar petición al servidor
            const response = await fetch(`${SERVER_URL}/api/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ 
                    username, 
                    password
                })
            });
            
            const data = await response.json();
            
            if (data.success) {
                showMessage(`¡Bienvenido, ${data.user.username}!`, 'success');
                
                sessionStorage.setItem('currentUser', JSON.stringify(data.user));
                
                // Redirigir después de un breve delay
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1500);
                
            } else {
                showMessage(data.message || 'Error al iniciar sesión', 'error');
                // Efecto de shake en el formulario
                loginForm.style.animation = 'shake 0.5s ease-in-out';
                setTimeout(() => {
                    loginForm.style.animation = '';
                }, 500);
            }
        } catch (error) {
            console.error('Error:', error);
            showMessage('Error de conexión. Intenta nuevamente.', 'error');
            
            // Efecto de shake en el formulario
            loginForm.style.animation = 'shake 0.5s ease-in-out';
            setTimeout(() => {
                loginForm.style.animation = '';
            }, 500);
        } finally {
            // Restaurar botón
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    });

    // Manejar el enlace de registro
    signupLink.addEventListener('click', function(e) {
        e.preventDefault();
        window.location.href = 'registro.html';
    });

    // Efecto de partículas en el fondo
    createParticles();
    
    // Función para crear partículas animadas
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
        
        // Crear partículas
        for (let i = 0; i < 20; i++) {
            createParticle(particlesContainer);
        }
    }
    
    function createParticle(container) {
        const particle = document.createElement('div');
        particle.style.cssText = `
            position: absolute;
            width: 4px;
            height: 4px;
            background: rgba(102, 126, 234, 0.3);
            border-radius: 50%;
            pointer-events: none;
        `;
        
        // Posición inicial aleatoria
        particle.style.left = Math.random() * 100 + '%';
        particle.style.top = Math.random() * 100 + '%';
        
        container.appendChild(particle);
        
        // Animar partícula
        animateParticle(particle);
    }
    
    function animateParticle(particle) {
        const duration = 3000 + Math.random() * 4000; // 3-7 segundos
        const initialX = parseFloat(particle.style.left);
        const initialY = parseFloat(particle.style.top);
        
        const targetX = Math.random() * 100;
        const targetY = Math.random() * 100;
        
        particle.animate([
            { 
                left: initialX + '%', 
                top: initialY + '%',
                opacity: 0.3 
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
            // Reiniciar animación
            particle.style.left = Math.random() * 100 + '%';
            particle.style.top = Math.random() * 100 + '%';
            animateParticle(particle);
        };
    }

    // Auto-rellenar campos si hay datos guardados
    const savedUser = sessionStorage.getItem('currentUser');
    if (savedUser) {
        try {
            const userData = JSON.parse(savedUser);
            document.getElementById('username').value = userData.username || '';
            document.getElementById('remember').checked = true;
        } catch (error) {
            console.log('Error al cargar datos guardados');
        }
    }

    // Atajos de teclado
    document.addEventListener('keydown', function(e) {
        // Enter para enviar formulario
        if (e.key === 'Enter' && !e.target.closest('form')) {
            const submitBtn = document.querySelector('.login-btn');
            if (submitBtn) {
                submitBtn.click();
            }
        }
        
        // Escape para limpiar mensajes
        if (e.key === 'Escape') {
            hideMessage();
        }
    });
});

// CSS para animación de shake
const shakeCSS = `
@keyframes shake {
    0%, 100% { transform: translateX(0); }
    10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
    20%, 40%, 60%, 80% { transform: translateX(5px); }
}
`;

// Agregar estilos de shake al documento
const styleSheet = document.createElement('style');
styleSheet.textContent = shakeCSS;
document.head.appendChild(styleSheet);