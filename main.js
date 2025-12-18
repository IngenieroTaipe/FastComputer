const { app, BrowserWindow } = require('electron');
const path = require('path');
const express = require('express');
const sql = require('mssql');

let mainWindow;
let serverInstance;
const PORT = 3000;

// Iniciar servidor Express
function startServer() {
    const server = express();
    const dbConfig = require('./src/config/database');
    
    // Middlewares
    server.use(express.json());
    server.use(express.static(path.join(__dirname, 'src/public')));
    
    // Conectar a BD
    sql.connect(dbConfig).then(() => {
        console.log('✅ Conectado a SQL Server');
    }).catch(err => {
        console.error('❌ Error conectando a la BD:', err);
    });
    
    // TODAS TUS RUTAS API AQUÍ
    server.post('/api/login', async (req, res) => {
        // Tu código de login
    });
    
    server.get('/api/profile/:userId', async (req, res) => {
        // Tu código
    });
    
    // ... Más rutas ...
    
    // Iniciar servidor
    serverInstance = server.listen(PORT, () => {
        console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
    });
}

// Crear ventana de Electron
function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        icon: path.join(__dirname, 'icon.ico'), // Tu icono
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true
        },
        autoHideMenuBar: true, // Ocultar menú
        // fullscreen: true, // Pantalla completa (opcional)
    });
    
    // Cargar tu app
    mainWindow.loadURL(`http://localhost:${PORT}`);
    
    // Abrir DevTools en desarrollo (quitar en producción)
    // mainWindow.webContents.openDevTools();
    
    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

// Iniciar app
app.whenReady().then(() => {
    startServer();
    
    // Esperar a que el servidor esté listo
    setTimeout(() => {
        createWindow();
    }, 1000);
    
    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

// Cerrar app
app.on('window-all-closed', () => {
    if (serverInstance) {
        serverInstance.close();
    }
    if (process.platform !== 'darwin') {
        app.quit();
    }
});