// ===============================
// auth.js — Módulo de autenticación y sesión
// ===============================

// URL base del servidor backend
const SERVER_URL = 'http://localhost:3000'; 
        //const SERVER_URL = 'https://3311b9e8e567.ngrok-free.app'; 

// Variable global compartida (el usuario actual)
export let currentUser = null;

// --- Cargar sesión al iniciar ---
export async function initAuth() {
    const savedUser = sessionStorage.getItem('currentUser');

    if (savedUser) {
    try {
      const tempUser = JSON.parse(savedUser);
      const userId = tempUser.id || tempUser.id_usuario;

      const profile = await fetchUserProfile(userId);
      if (profile) {
        currentUser = profile;
        sessionStorage.setItem('currentUser', JSON.stringify(profile));
      } else {
        currentUser = null;
        sessionStorage.removeItem('currentUser');
      }
    } catch (err) {
      console.error('Error al cargar usuario:', err);
      currentUser = null;
      sessionStorage.removeItem('currentUser');
    }
  } else {
    // No hay sesión → invitado
    currentUser = null;
  }
  return currentUser;
}

// --- Obtener perfil actualizado desde el backend ---
async function fetchUserProfile(userId) {
  if (!userId) return null;
  try {
    const res = await fetch(`${SERVER_URL}/api/profile/${userId}`);
    const data = await res.json();
    return data.success ? data.user : null;
  } catch (err) {
    console.error('Error al obtener perfil del servidor:', err);
    return null;
  }
}

// --- Guardar usuario (al iniciar sesión) ---
export function setCurrentUser(user) {
  if (!user) return;
  sessionStorage.setItem('currentUser', JSON.stringify(user));
  currentUser = user;
}

// --- Cerrar sesión ---
export function logout() {
  sessionStorage.removeItem('currentUser');
  currentUser = null;
  updateUserInterface(null); // UI vuelve a modo invitado
}

// --- Actualizar el header según el estado ---
export function updateUserInterface(user = currentUser) {
  const userName = document.getElementById('userName');
  const userStatus = document.getElementById('userStatus');
  const userAvatar = document.getElementById('userAvatar');
  const welcomeTitle = document.getElementById('welcomeTitle');
  const loginTime = document.getElementById('loginTime');
  const logoutBtn = document.getElementById('logoutBtn');

  if (!userName || !userAvatar) return;

  if (user && user.username) {
    // Usuario autenticado
    userName.textContent = user.username;
    userStatus.textContent = 'En línea';
    if(welcomeTitle)
        welcomeTitle.textContent = `¡Bienvenido, ${user.username}!`;

    logoutBtn.style.display = 'block';
    userAvatar.innerHTML = user.username.charAt(0).toUpperCase();
    userAvatar.style.background = 'linear-gradient(135deg, #667eea, #764ba2)';
    userAvatar.style.color = 'white';
    userAvatar.style.fontWeight = 'bold';

    const now = new Date();
    if(loginTime){
        loginTime.textContent = now.toLocaleString();
        document.getElementById('lastLogin').style.display = 'block';
    }
        
  } else {
    // Invitado (sin sesión)
    userName.textContent = 'Iniciar Sesión';
    userStatus.textContent = 'No autenticado';
    if(welcomeTitle)
        welcomeTitle.textContent = '¡Bienvenido!';

    logoutBtn.style.display = 'none';
    userAvatar.innerHTML = '<i class="fas fa-user"></i>';
    userAvatar.style.background = 'rgba(255,255,255,0.1)';
    userAvatar.style.color = 'rgba(255,255,255,0.7)';
    
    if(loginTime)
        document.getElementById('lastLogin').style.display = 'none';
  }
}
