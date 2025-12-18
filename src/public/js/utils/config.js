// 1. Obtiene el origen completo (ej. http://localhost:3000 o https://[ngrok].app)
const CURRENT_ORIGIN = window.location.origin;

// 2. Determina el protocolo seguro si no estamos en localhost
let protocol = CURRENT_ORIGIN.startsWith('https') ? 'https' : 'http';

// 3. Si estás usando ngrok, siempre es mejor forzar HTTPS para las peticiones API
// Esto es crucial porque el navegador móvil exigirá HTTPS.
if (CURRENT_ORIGIN.includes('ngrok-free.app') && protocol === 'http') {
    protocol = 'https';
}

// 4. Combina el protocolo con el host para crear la URL base
// Reemplaza el protocolo actual con HTTPS si es necesario y asegura que el puerto esté incluido
// Si estás en localhost, será http://localhost:3000
// Si estás en ngrok, será https://[ngrok].app (quitando cualquier protocolo http anterior)
export const SERVER_URL = `${protocol}://${window.location.host}`;

console.log(`[Config] SERVER_URL establecida en: ${SERVER_URL}`);