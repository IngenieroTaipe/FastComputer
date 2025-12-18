console.log('🚀 Iniciando servidor...');
const express = require('express');
const sql = require('mssql');
const bcrypt = require('bcrypt');
const cors = require('cors');
require('dotenv').config();
const path = require('path')
const saltRounds = 10;

const dbConfig = require('./src/config/database');
const app = express();

app.use(express.static(path.join(__dirname, 'src/public'))); 


// Middlewares
app.use(express.json());
app.use(cors());

app.get('/', (req, res) => {
    // Reemplaza 'tienda.html' por el nombre de tu archivo de inicio real
    res.sendFile(path.join(__dirname, 'src', 'public', 'index.html')); 
});


// Conectar a la base de datos
sql.connect(dbConfig).then(() => {
    console.log('✅ Conectado a SQL Server');
}).catch(err => {
    console.error('❌ Error conectando a la BD:', err);
});

// Iniciar servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});



// 🔐 RUTA DE LOGIN
app.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        
        // Validar datos
        if (!username || !password) {
            return res.status(400).json({ 
                success: false, 
                message: 'Usuario y contraseña son requeridos' 
            });
        }

        // Buscar usuario en la BD
        const request = new sql.Request();
        request.input('username', sql.NVarChar, username);
        
        const result = await request.query(
            'SELECT * FROM usuarios WHERE username_usuario = @username'
        );

        if (result.recordset.length === 0) {
            return res.status(401).json({ 
                success: false, 
                message: 'Usuario no encontrado' 
            });
        }

        const user = result.recordset[0];

        // Verificar contraseña (en este ejemplo simple, sin encriptar)
        const passwordMatch = await bcrypt.compare(password, user.password_usuario);

        if (!passwordMatch) { // Si NO coinciden
            return res.status(401).json({ 
                success: false, 
                message: 'Contraseña incorrecta' 
            });
        }

        // Login exitoso
        res.json({ 
            success: true, 
            message: 'Login exitoso',
            user: {
                id: user.id_usuario,
                username: user.username_usuario,
                email: user.email_usuario
            }
        });

    } catch (error) {
        console.error('Error en login:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error del servidor' 
        });
    }
});








// 📝 RUTA DE REGISTRO
app.post('/api/register', async (req, res) => {
    try {
        const { username, password, email, telefono, nombre, apellido } = req.body;

        // Validaciones básicas
        if (!username || !password || !email || !telefono) {
            return res.status(400).json({ 
                success: false, 
                message: 'Usuario, contraseña, email y teléfono son requeridos' 
            });
        }

        // Validar formato de email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ 
                success: false, 
                message: 'El formato del email no es válido' 
            });
        }

        // Validar longitud mínima de contraseña
        if (password.length < 6) {
            return res.status(400).json({ 
                success: false, 
                message: 'La contraseña debe tener al menos 6 caracteres' 
            });
        }

        // Validar longitud mínima de usuario
        if (username.length < 3) {
            return res.status(400).json({ 
                success: false, 
                message: 'El usuario debe tener al menos 3 caracteres' 
            });
        }

        // Verificar si el usuario ya existe
        const checkUserRequest = new sql.Request();
        checkUserRequest.input('username', sql.NVarChar, username);
        
        const existingUser = await checkUserRequest.query(
            'SELECT id_usuario FROM usuarios WHERE username_usuario = @username'
        );
// Código de estado 409 (Conflict) para usuario o email existente
        if (existingUser.recordset.length > 0) {
            return res.status(409).json({ 
                success: false, 
                message: 'El nombre de usuario ya está en uso' 
            });
        }

        // Validar formato de teléfono (ejemplo: 9 dígitos)
        const telefonoRegex = /^\d{9}$/; 
        if (!telefonoRegex.test(telefono)) {
            return res.status(400).json({ 
                success: false, 
                message: 'El número de teléfono debe ser de 9 dígitos numéricos' 
            });
        }

        // Verificar si el email ya existe
        const checkEmailRequest = new sql.Request();
        checkEmailRequest.input('email', sql.NVarChar, email);
        
        const existingEmail = await checkEmailRequest.query(
            'SELECT id_usuario FROM usuarios WHERE email_usuario = @email'
        );

        if (existingEmail.recordset.length > 0) {
            return res.status(409).json({ 
                success: false, 
                message: 'El email ya está registrado' 
            });
        }

        // Hashing de la contraseña
        const hashedPassword = await bcrypt.hash(password, saltRounds);


        // Crear nuevo usuario
        const insertRequest = new sql.Request();
        insertRequest.input('username', sql.NVarChar, username);
        insertRequest.input('password', sql.NVarChar, hashedPassword); // USAR EL HASHED PASSWORD
        insertRequest.input('email', sql.NVarChar, email);
        insertRequest.input('telefono', sql.NVarChar, telefono);
        insertRequest.input('nombre', sql.NVarChar, nombre || null);
        insertRequest.input('apellido', sql.NVarChar, apellido || null);

        await insertRequest.query(`
            INSERT INTO usuarios (username_usuario, password_usuario, email_usuario, telefono_usuario, nombre_usuario, apellido_usuario) 
            VALUES (@username, @password, @email, @telefono, @nombre, @apellido)
        `);

        res.json({ 
            success: true, 
            message: 'Usuario creado exitosamente' 
        });

    } catch (error) {
        console.error('Error en registro:', error);
        
        // Manejar errores específicos de SQL Server
        if (error.number === 2627) { // Violación de constraint UNIQUE
            return res.status(409).json({ 
                success: false, 
                message: 'El usuario o email ya existe' 
            });
        }
        
        res.status(500).json({ 
            success: false, 
            message: 'Error del servidor' 
        });
    }
});

// 🔍 RUTA PARA VERIFICAR DISPONIBILIDAD DE USERNAME
app.post('/api/check-username', async (req, res) => {
    try {
        const { username } = req.body;
        
        if (!username || username.length < 3) {
            return res.status(400).json({ 
                success: false, 
                message: 'Usuario debe tener al menos 3 caracteres' 
            });
        }

        const checkRequest = new sql.Request();
        checkRequest.input('username', sql.NVarChar, username);
        
        const result = await checkRequest.query(
            'SELECT id_usuario FROM usuarios WHERE username_usuario = @username'
        );

        res.json({ 
            success: true, 
            available: result.recordset.length === 0 
        });

    } catch (error) {
        console.error('Error verificando usuario:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error del servidor' 
        });
    }
});











// 👤 RUTA PARA OBTENER DATOS DEL PERFIL
app.get('/api/profile/:userId', async (req, res) => {
    try {
        const { userId } = req.params;

        if (!userId) {
            return res.status(400).json({ 
                success: false, 
                message: 'ID de usuario requerido' 
            });
        }

        const request = new sql.Request();
        request.input('userId', sql.Int, userId);
        
        const result = await request.query(`
            SELECT 
                id_usuario,
                username_usuario,
                email_usuario,
                telefono_usuario,
                nombre_usuario,
                apellido_usuario,
                fecha_creacion_usuario,
                fecha_actualizacion_usuario
            FROM usuarios 
            WHERE id_usuario = @userId
        `);

        if (result.recordset.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Usuario no encontrado' 
            });
        }

        const user = result.recordset[0];
        
        res.json({ 
            success: true, 
            user: {
                id: user.id_usuario,
                username: user.username_usuario,
                email: user.email_usuario,
                telefono: user.telefono_usuario,
                nombre: user.nombre_usuario,
                apellido: user.apellido_usuario,
                fechaCreacion: user.fecha_creacion_usuario,
                fechaActualizacion: user.fecha_actualizacion_usuario
            }
        });

    } catch (error) {
        console.error('Error obteniendo perfil:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error del servidor' 
        });
    }
});

// ✏️ RUTA PARA ACTUALIZAR PERFIL
app.put('/api/profile/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const { email, telefono, nombre, apellido, currentPassword, newPassword } = req.body;

        if (!userId) {
            return res.status(400).json({ 
                success: false, 
                message: 'ID de usuario requerido' 
            });
        }

        // Validar formato de email
        if (email) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'El formato del email no es válido' 
                });
            }
        }

        // Validar teléfono
        if (telefono && telefono.length < 8) {
            return res.status(400).json({ 
                success: false, 
                message: 'El teléfono debe tener al menos 8 caracteres' 
            });
        }

        // Si quiere cambiar contraseña, verificar la actual
        if (newPassword) {
            if (!currentPassword) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Contraseña actual requerida para cambiar contraseña' 
                });
            }

            if (newPassword.length < 6) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'La nueva contraseña debe tener al menos 6 caracteres' 
                });
            }

            // Verificar contraseña actual
            const verifyRequest = new sql.Request();
            verifyRequest.input('userId', sql.Int, userId);
            
            const userResult = await verifyRequest.query(
                'SELECT password_usuario FROM usuarios WHERE id_usuario = @userId'
            );

            if (userResult.recordset.length === 0) {
                return res.status(404).json({ 
                    success: false, 
                    message: 'Usuario no encontrado' 
                });
            }

            // En producción deberías usar bcrypt.compare()
            if (currentPassword !== userResult.recordset[0].password_usuario) {
                return res.status(401).json({ 
                    success: false, 
                    message: 'Contraseña actual incorrecta' 
                });
            }
        }

        // Verificar si el email ya está en uso por otro usuario
        if (email) {
            const checkEmailRequest = new sql.Request();
            checkEmailRequest.input('email', sql.NVarChar, email);
            checkEmailRequest.input('userId', sql.Int, userId);
            
            const existingEmail = await checkEmailRequest.query(`
                SELECT id_usuario FROM usuarios 
                WHERE email_usuario = @email AND id_usuario != @userId
            `);

            if (existingEmail.recordset.length > 0) {
                return res.status(409).json({ 
                    success: false, 
                    message: 'El email ya está en uso por otro usuario' 
                });
            }
        }

        // Construir query de actualización dinámicamente
        let updateFields = [];
        let updateRequest = new sql.Request();
        updateRequest.input('userId', sql.Int, userId);

        if (email) {
            updateFields.push('email_usuario = @email');
            updateRequest.input('email', sql.NVarChar, email);
        }
        
        if (telefono) {
            updateFields.push('telefono_usuario = @telefono');
            updateRequest.input('telefono', sql.NVarChar, telefono);
        }
        
        if (nombre !== undefined) {
            updateFields.push('nombre_usuario = @nombre');
            updateRequest.input('nombre', sql.NVarChar, nombre || null);
        }
        
        if (apellido !== undefined) {
            updateFields.push('apellido_usuario = @apellido');
            updateRequest.input('apellido', sql.NVarChar, apellido || null);
        }

        if (newPassword) {
            updateFields.push('password_usuario = @newPassword');
            updateRequest.input('newPassword', sql.NVarChar, newPassword); // En producción, hashear
        }

        // Siempre actualizar fecha de modificación
        updateFields.push('fecha_actualizacion_usuario = GETDATE()');

        if (updateFields.length === 1) { // Solo fecha de actualización
            return res.status(400).json({ 
                success: false, 
                message: 'No hay datos para actualizar' 
            });
        }

        const updateQuery = `
            UPDATE usuarios 
            SET ${updateFields.join(', ')}
            WHERE id_usuario = @userId
        `;

        await updateRequest.query(updateQuery);

        res.json({ 
            success: true, 
            message: 'Perfil actualizado exitosamente' 
        });

    } catch (error) {
        console.error('Error actualizando perfil:', error);
        
        // Manejar errores específicos de SQL Server
        if (error.number === 2627) { // Violación de constraint UNIQUE
            return res.status(409).json({ 
                success: false, 
                message: 'El email ya está en uso' 
            });
        }
        
        res.status(500).json({ 
            success: false, 
            message: 'Error del servidor' 
        });
    }
});

// 🔐 RUTA PARA CAMBIAR SOLO LA CONTRASEÑA
app.put('/api/profile/:userId/password', async (req, res) => {
    try {
        const { userId } = req.params;
        const { currentPassword, newPassword, confirmPassword } = req.body;

        // Validaciones
        if (!currentPassword || !newPassword || !confirmPassword) {
            return res.status(400).json({ 
                success: false, 
                message: 'Todos los campos de contraseña son requeridos' 
            });
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({ 
                success: false, 
                message: 'Las contraseñas nuevas no coinciden' 
            });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({ 
                success: false, 
                message: 'La nueva contraseña debe tener al menos 6 caracteres' 
            });
        }

        // Verificar contraseña actual
        const verifyRequest = new sql.Request();
        verifyRequest.input('userId', sql.Int, userId);
        
        const userResult = await verifyRequest.query(
            'SELECT password_usuario FROM usuarios WHERE id_usuario = @userId'
        );

        if (userResult.recordset.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Usuario no encontrado' 
            });
        }

        // En producción usar bcrypt.compare()
        if (currentPassword !== userResult.recordset[0].password_usuario) {
            return res.status(401).json({ 
                success: false, 
                message: 'Contraseña actual incorrecta' 
            });
        }

        // Actualizar contraseña
        const updateRequest = new sql.Request();
        updateRequest.input('userId', sql.Int, userId);
        updateRequest.input('newPassword', sql.NVarChar, newPassword); // En producción, hashear

        await updateRequest.query(`
            UPDATE usuarios 
            SET password_usuario = @newPassword,
                fecha_actualizacion_usuario = GETDATE()
            WHERE id_usuario = @userId
        `);

        res.json({ 
            success: true, 
            message: 'Contraseña actualizada exitosamente' 
        });

    } catch (error) {
        console.error('Error cambiando contraseña:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error del servidor' 
        });
    }
});






///////////////////////////////////////////////////
//📦 RUTA PARA OBTENER TODOS LOS PRODUCTOS
///////////////////////////////////////////////////

app.get('/api/productos', async (req, res) => {
    try {
        const { categoria, search, ordenar } = req.query;

        let query = `
            SELECT 
                p.id_producto,
                p.nombre_producto,
                p.descripcion_producto,
                p.precio_producto,
                p.stock_producto,
                p.codigo_producto,
                p.imagen_producto,
                p.estado_producto,
                c.nombre_categoria,
                c.id_categoria
            FROM productos p
            LEFT JOIN categorias c ON p.id_categoria = c.id_categoria
            WHERE p.estado_producto = 1
        `;

        const request = new sql.Request();

        // Filtrar por categoría
        if (categoria && categoria !== 'todos') {
            query += ' AND c.id_categoria = @categoria';
            request.input('categoria', sql.Int, parseInt(categoria));
        }

        // Buscar por nombre
        if (search) {
            query += ' AND (p.nombre_producto LIKE @search OR p.descripcion_producto LIKE @search OR p.codigo_producto LIKE @search)';
            request.input('search', sql.NVarChar, `%${search}%`);
        }

        // Ordenar
        if (ordenar === 'precio_asc') {
            query += ' ORDER BY p.precio_producto ASC';
        } else if (ordenar === 'precio_desc') {
            query += ' ORDER BY p.precio_producto DESC';
        } else if (ordenar === 'nombre') {
            query += ' ORDER BY p.nombre_producto ASC';
        } else {
            query += ' ORDER BY p.fecha_creacion_producto DESC';
        }

        const result = await request.query(query);

        res.json({
            success: true,
            productos: result.recordset
        });

    } catch (error) {
        console.error('Error obteniendo productos:', error);
        res.status(500).json({
            success: false,
            message: 'Error del servidor'
        });
    }
});

// 📦 RUTA PARA OBTENER UN PRODUCTO POR ID
app.get('/api/productos/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const request = new sql.Request();
        request.input('id', sql.Int, id);

        const result = await request.query(`
            SELECT 
                p.*,
                c.nombre_categoria
            FROM productos p
            LEFT JOIN categorias c ON p.id_categoria = c.id_categoria
            WHERE p.id_producto = @id
        `);

        if (result.recordset.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Producto no encontrado'
            });
        }

        res.json({
            success: true,
            producto: result.recordset[0]
        });

    } catch (error) {
        console.error('Error obteniendo producto:', error);
        res.status(500).json({
            success: false,
            message: 'Error del servidor'
        });
    }
});

// 📦 RUTA PARA CREAR PRODUCTO
app.post('/api/productos', async (req, res) => {
    try {
        const { nombre, descripcion, precio, stock, categoria, codigo, imagen } = req.body;

        // Validaciones
        if (!nombre || !precio) {
            return res.status(400).json({
                success: false,
                message: 'Nombre y precio son requeridos'
            });
        }

        if (precio <= 0) {
            return res.status(400).json({
                success: false,
                message: 'El precio debe ser mayor a 0'
            });
        }

        // Verificar código único
        if (codigo) {
            const checkRequest = new sql.Request();
            checkRequest.input('codigo', sql.NVarChar, codigo);
            
            const existing = await checkRequest.query(
                'SELECT id_producto FROM productos WHERE codigo_producto = @codigo'
            );

            if (existing.recordset.length > 0) {
                return res.status(409).json({
                    success: false,
                    message: 'El código de producto ya existe'
                });
            }
        }

        const request = new sql.Request();
        request.input('nombre', sql.NVarChar, nombre);
        request.input('descripcion', sql.NVarChar, descripcion || null);
        request.input('precio', sql.Decimal(10, 2), precio);
        request.input('stock', sql.Int, stock || 0);
        request.input('categoria', sql.Int, categoria || null);
        request.input('codigo', sql.NVarChar, codigo || null);
        request.input('imagen', sql.NVarChar, imagen || null);

        const result = await request.query(`
            INSERT INTO productos 
            (nombre_producto, descripcion_producto, precio_producto, stock_producto, id_categoria, codigo_producto, imagen_producto)
            VALUES (@nombre, @descripcion, @precio, @stock, @categoria, @codigo, @imagen);
            SELECT SCOPE_IDENTITY() AS id_producto;
        `);

        res.json({
            success: true,
            message: 'Producto creado exitosamente',
            id_producto: result.recordset[0].id_producto
        });

    } catch (error) {
        console.error('Error creando producto:', error);
        res.status(500).json({
            success: false,
            message: 'Error del servidor'
        });
    }
});

// 📦 RUTA PARA ACTUALIZAR PRODUCTO
app.put('/api/productos/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, descripcion, precio, stock, categoria, codigo, imagen, estado } = req.body;

        // Validaciones
        if (precio && precio <= 0) {
            return res.status(400).json({
                success: false,
                message: 'El precio debe ser mayor a 0'
            });
        }

        // Verificar código único (excluyendo el producto actual)
        if (codigo) {
            const checkRequest = new sql.Request();
            checkRequest.input('codigo', sql.NVarChar, codigo);
            checkRequest.input('id', sql.Int, id);
            
            const existing = await checkRequest.query(
                'SELECT id_producto FROM productos WHERE codigo_producto = @codigo AND id_producto != @id'
            );

            if (existing.recordset.length > 0) {
                return res.status(409).json({
                    success: false,
                    message: 'El código de producto ya existe'
                });
            }
        }

        const request = new sql.Request();
        request.input('id', sql.Int, id);
        request.input('nombre', sql.NVarChar, nombre);
        request.input('descripcion', sql.NVarChar, descripcion || null);
        request.input('precio', sql.Decimal(10, 2), precio);
        request.input('stock', sql.Int, stock || 0);
        request.input('categoria', sql.Int, categoria || null);
        request.input('codigo', sql.NVarChar, codigo || null);
        request.input('imagen', sql.NVarChar, imagen || null);
        request.input('estado', sql.Bit, estado !== undefined ? estado : 1);

        await request.query(`
            UPDATE productos 
            SET nombre_producto = @nombre,
                descripcion_producto = @descripcion,
                precio_producto = @precio,
                stock_producto = @stock,
                id_categoria = @categoria,
                codigo_producto = @codigo,
                imagen_producto = @imagen,
                estado_producto = @estado,
                fecha_actualizacion_producto = GETDATE()
            WHERE id_producto = @id
        `);

        res.json({
            success: true,
            message: 'Producto actualizado exitosamente'
        });

    } catch (error) {
        console.error('Error actualizando producto:', error);
        res.status(500).json({
            success: false,
            message: 'Error del servidor'
        });
    }
});

// 📦 RUTA PARA ELIMINAR PRODUCTO (Soft delete)
app.delete('/api/productos/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const request = new sql.Request();
        request.input('id', sql.Int, id);

        await request.query(`
            UPDATE productos 
            SET estado_producto = 0,
                fecha_actualizacion_producto = GETDATE()
            WHERE id_producto = @id
        `);

        res.json({
            success: true,
            message: 'Producto eliminado exitosamente'
        });

    } catch (error) {
        console.error('Error eliminando producto:', error);
        res.status(500).json({
            success: false,
            message: 'Error del servidor'
        });
    }
});

// 📂 RUTA PARA OBTENER TODAS LAS CATEGORÍAS
app.get('/api/categorias', async (req, res) => {
    try {
        const request = new sql.Request();
        
        const result = await request.query(`
            SELECT 
                id_categoria,
                nombre_categoria,
                descripcion_categoria,
                (SELECT COUNT(*) FROM productos WHERE id_categoria = c.id_categoria AND estado_producto = 1) as cantidad_productos
            FROM categorias c
            ORDER BY nombre_categoria
        `);

        res.json({
            success: true,
            categorias: result.recordset
        });

    } catch (error) {
        console.error('Error obteniendo categorías:', error);
        res.status(500).json({
            success: false,
            message: 'Error del servidor'
        });
    }
});









// ❤️ LISTA DE DESEOS - Obtener productos de la lista
app.get('/api/lista-deseos/:userId', async (req, res) => {
    try {
        const { userId } = req.params;

        const request = new sql.Request();
        request.input('userId', sql.Int, userId);

        const result = await request.query(`
            SELECT 
                ld.id_deseo,
                ld.fecha_agregado,
                p.id_producto,
                p.nombre_producto,
                p.descripcion_producto,
                p.precio_producto,
                p.stock_producto,
                p.imagen_producto,
                c.nombre_categoria
            FROM lista_deseos ld
            INNER JOIN productos p ON ld.id_producto = p.id_producto
            LEFT JOIN categorias c ON p.id_categoria = c.id_categoria
            WHERE ld.id_usuario = @userId AND p.estado_producto = 1
            ORDER BY ld.fecha_agregado DESC
        `);

        res.json({
            success: true,
            deseos: result.recordset
        });

    } catch (error) {
        console.error('Error obteniendo lista de deseos:', error);
        res.status(500).json({
            success: false,
            message: 'Error del servidor'
        });
    }
});

// ❤️ LISTA DE DESEOS - Agregar producto
app.post('/api/lista-deseos', async (req, res) => {
    try {
        const { userId, productoId } = req.body;

        if (!userId || !productoId) {
            return res.status(400).json({
                success: false,
                message: 'Usuario y producto son requeridos'
            });
        }

        const request = new sql.Request();
        request.input('userId', sql.Int, userId);
        request.input('productoId', sql.Int, productoId);

        await request.query(`
            INSERT INTO lista_deseos (id_usuario, id_producto)
            VALUES (@userId, @productoId)
        `);

        res.json({
            success: true,
            message: 'Producto agregado a lista de deseos'
        });

    } catch (error) {
        if (error.number === 2627) { // Ya existe
            return res.status(409).json({
                success: false,
                message: 'El producto ya está en tu lista de deseos'
            });
        }
        console.error('Error agregando a lista de deseos:', error);
        res.status(500).json({
            success: false,
            message: 'Error del servidor'
        });
    }
});

// ❤️ LISTA DE DESEOS - Eliminar producto
app.delete('/api/lista-deseos/:userId/:productoId', async (req, res) => {
    try {
        const { userId, productoId } = req.params;

        const request = new sql.Request();
        request.input('userId', sql.Int, userId);
        request.input('productoId', sql.Int, productoId);

        await request.query(`
            DELETE FROM lista_deseos 
            WHERE id_usuario = @userId AND id_producto = @productoId
        `);

        res.json({
            success: true,
            message: 'Producto eliminado de lista de deseos'
        });

    } catch (error) {
        console.error('Error eliminando de lista de deseos:', error);
        res.status(500).json({
            success: false,
            message: 'Error del servidor'
        });
    }
});

// 🛒 CARRITO - Obtener productos del carrito
app.get('/api/carrito/:userId', async (req, res) => {
    try {
        const { userId } = req.params;

        const request = new sql.Request();
        request.input('userId', sql.Int, userId);

        const result = await request.query(`
            SELECT 
                c.id_carrito,
                c.cantidad,
                c.fecha_agregado,
                p.id_producto,
                p.nombre_producto,
                p.descripcion_producto,
                p.precio_producto,
                p.stock_producto,
                p.imagen_producto,
                (c.cantidad * p.precio_producto) as subtotal
            FROM carrito c
            INNER JOIN productos p ON c.id_producto = p.id_producto
            WHERE c.id_usuario = @userId AND p.estado_producto = 1
            ORDER BY c.fecha_agregado DESC
        `);

        const total = result.recordset.reduce((sum, item) => sum + parseFloat(item.subtotal), 0);

        res.json({
            success: true,
            carrito: result.recordset,
            total: total.toFixed(2),
            cantidad_items: result.recordset.length
        });

    } catch (error) {
        console.error('Error obteniendo carrito:', error);
        res.status(500).json({
            success: false,
            message: 'Error del servidor'
        });
    }
});

// 🛒 CARRITO - Agregar producto
app.post('/api/carrito', async (req, res) => {
    try {
        const { userId, productoId, cantidad } = req.body;

        if (!userId || !productoId) {
            return res.status(400).json({
                success: false,
                message: 'Usuario y producto son requeridos'
            });
        }

        // Verificar stock disponible
        const checkStock = new sql.Request();
        checkStock.input('productoId', sql.Int, productoId);
        const stockResult = await checkStock.query(`
            SELECT stock_producto FROM productos WHERE id_producto = @productoId
        `);

        if (stockResult.recordset.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Producto no encontrado'
            });
        }

        const stockDisponible = stockResult.recordset[0].stock_producto;
        const cantidadSolicitada = cantidad || 1;

        if (cantidadSolicitada > stockDisponible) {
            return res.status(400).json({
                success: false,
                message: `Solo hay ${stockDisponible} unidades disponibles`
            });
        }

        const request = new sql.Request();
        request.input('userId', sql.Int, userId);
        request.input('productoId', sql.Int, productoId);
        request.input('cantidad', sql.Int, cantidadSolicitada);

        // Verificar si ya existe en el carrito
        const existente = await request.query(`
            SELECT cantidad FROM carrito 
            WHERE id_usuario = @userId AND id_producto = @productoId
        `);

        if (existente.recordset.length > 0) {
            // Actualizar cantidad
            const nuevaCantidad = existente.recordset[0].cantidad + cantidadSolicitada;
            
            if (nuevaCantidad > stockDisponible) {
                return res.status(400).json({
                    success: false,
                    message: `Solo hay ${stockDisponible} unidades disponibles`
                });
            }

            await request.query(`
                UPDATE carrito 
                SET cantidad = ${nuevaCantidad}
                WHERE id_usuario = @userId AND id_producto = @productoId
            `);

            res.json({
                success: true,
                message: 'Cantidad actualizada en el carrito'
            });
        } else {
            // Insertar nuevo
            await request.query(`
                INSERT INTO carrito (id_usuario, id_producto, cantidad)
                VALUES (@userId, @productoId, @cantidad)
            `);

            res.json({
                success: true,
                message: 'Producto agregado al carrito'
            });
        }

    } catch (error) {
        console.error('Error agregando al carrito:', error);
        res.status(500).json({
            success: false,
            message: 'Error del servidor'
        });
    }
});

// 🛒 CARRITO - Actualizar cantidad
app.put('/api/carrito/:userId/:productoId', async (req, res) => {
    try {
        const { userId, productoId } = req.params;
        const { cantidad } = req.body;

        if (!cantidad || cantidad < 1) {
            return res.status(400).json({
                success: false,
                message: 'Cantidad inválida'
            });
        }

        // Verificar stock
        const checkStock = new sql.Request();
        checkStock.input('productoId', sql.Int, productoId);
        const stockResult = await checkStock.query(`
            SELECT stock_producto FROM productos WHERE id_producto = @productoId
        `);

        if (cantidad > stockResult.recordset[0].stock_producto) {
            return res.status(400).json({
                success: false,
                message: `Solo hay ${stockResult.recordset[0].stock_producto} unidades disponibles`
            });
        }

        const request = new sql.Request();
        request.input('userId', sql.Int, userId);
        request.input('productoId', sql.Int, productoId);
        request.input('cantidad', sql.Int, cantidad);

        await request.query(`
            UPDATE carrito 
            SET cantidad = @cantidad
            WHERE id_usuario = @userId AND id_producto = @productoId
        `);

        res.json({
            success: true,
            message: 'Cantidad actualizada'
        });

    } catch (error) {
        console.error('Error actualizando carrito:', error);
        res.status(500).json({
            success: false,
            message: 'Error del servidor'
        });
    }
});

// 🛒 CARRITO - Eliminar producto
app.delete('/api/carrito/:userId/:productoId', async (req, res) => {
    try {
        const { userId, productoId } = req.params;

        const request = new sql.Request();
        request.input('userId', sql.Int, userId);
        request.input('productoId', sql.Int, productoId);

        await request.query(`
            DELETE FROM carrito 
            WHERE id_usuario = @userId AND id_producto = @productoId
        `);

        res.json({
            success: true,
            message: 'Producto eliminado del carrito'
        });

    } catch (error) {
        console.error('Error eliminando del carrito:', error);
        res.status(500).json({
            success: false,
            message: 'Error del servidor'
        });
    }
});

// 🛒 CARRITO - Vaciar carrito
app.delete('/api/carrito/:userId', async (req, res) => {
    try {
        const { userId } = req.params;

        const request = new sql.Request();
        request.input('userId', sql.Int, userId);

        await request.query(`
            DELETE FROM carrito WHERE id_usuario = @userId
        `);

        res.json({
            success: true,
            message: 'Carrito vaciado'
        });

    } catch (error) {
        console.error('Error vaciando carrito:', error);
        res.status(500).json({
            success: false,
            message: 'Error del servidor'
        });
    }
});










// 💳 CHECKOUT - Crear pedido
app.post('/api/checkout', async (req, res) => {
    try {
        const { 
            userId, 
            datosEnvio, 
            metodoPago, 
            numeroOperacion,
            items,
            total 
        } = req.body;

        // Validaciones
        if (!userId || !datosEnvio || !metodoPago || !items || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Faltan datos requeridos para procesar el pedido'
            });
        }

        // Validar stock de todos los productos
        for (const item of items) {
            const checkStock = new sql.Request();
            checkStock.input('productoId', sql.Int, item.id_producto);
            
            const stockResult = await checkStock.query(
                'SELECT stock_producto FROM productos WHERE id_producto = @productoId'
            );

            if (stockResult.recordset.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: `Producto ${item.nombre_producto} no encontrado`
                });
            }

            const stockDisponible = stockResult.recordset[0].stock_producto;
            
            if (item.cantidad > stockDisponible) {
                return res.status(400).json({
                    success: false,
                    message: `Stock insuficiente para ${item.nombre_producto}. Solo hay ${stockDisponible} unidades disponibles`
                });
            }
        }

        // Crear el pedido
        const pedidoRequest = new sql.Request();
        pedidoRequest.input('userId', sql.Int, userId);
        pedidoRequest.input('total', sql.Decimal(10, 2), total);
        pedidoRequest.input('nombreCompleto', sql.NVarChar, datosEnvio.nombreCompleto);
        pedidoRequest.input('telefono', sql.NVarChar, datosEnvio.telefono);
        pedidoRequest.input('direccion', sql.NVarChar, datosEnvio.direccion);
        pedidoRequest.input('ciudad', sql.NVarChar, datosEnvio.ciudad);
        pedidoRequest.input('codigoPostal', sql.NVarChar, datosEnvio.codigoPostal || null);
        pedidoRequest.input('referencia', sql.NVarChar, datosEnvio.referencia || null);
        pedidoRequest.input('metodoPago', sql.NVarChar, metodoPago);
        pedidoRequest.input('numeroOperacion', sql.NVarChar, numeroOperacion || null);

        const pedidoResult = await pedidoRequest.query(`
            INSERT INTO pedidos (
                id_usuario, total_pedido, nombre_completo, telefono, 
                direccion, ciudad, codigo_postal, referencia, 
                metodo_pago, numero_operacion, estado_pedido
            )
            VALUES (
                @userId, @total, @nombreCompleto, @telefono, 
                @direccion, @ciudad, @codigoPostal, @referencia, 
                @metodoPago, @numeroOperacion, 'Procesando'
            );
            SELECT SCOPE_IDENTITY() AS id_pedido;
        `);

        const pedidoId = pedidoResult.recordset[0].id_pedido;

        // Insertar detalles del pedido y actualizar stock
        for (const item of items) {
            const detalleRequest = new sql.Request();
            detalleRequest.input('pedidoId', sql.Int, pedidoId);
            detalleRequest.input('productoId', sql.Int, item.id_producto);
            detalleRequest.input('cantidad', sql.Int, item.cantidad);
            detalleRequest.input('precioUnitario', sql.Decimal(10, 2), item.precio_producto);
            detalleRequest.input('subtotal', sql.Decimal(10, 2), item.subtotal);

            await detalleRequest.query(`
                INSERT INTO detalle_pedido (id_pedido, id_producto, cantidad, precio_unitario, subtotal)
                VALUES (@pedidoId, @productoId, @cantidad, @precioUnitario, @subtotal)
            `);

            // Actualizar stock del producto
            const updateStock = new sql.Request();
            updateStock.input('productoId', sql.Int, item.id_producto);
            updateStock.input('cantidad', sql.Int, item.cantidad);

            await updateStock.query(`
                UPDATE productos 
                SET stock_producto = stock_producto - @cantidad
                WHERE id_producto = @productoId
            `);
        }

        // Vaciar el carrito del usuario
        const clearCart = new sql.Request();
        clearCart.input('userId', sql.Int, userId);
        await clearCart.query('DELETE FROM carrito WHERE id_usuario = @userId');

        res.json({
            success: true,
            message: 'Pedido procesado exitosamente',
            pedidoId: pedidoId
        });

    } catch (error) {
        console.error('Error procesando checkout:', error);
        res.status(500).json({
            success: false,
            message: 'Error al procesar el pedido'
        });
    }
});

// 📦 PEDIDOS - Obtener pedido por ID
app.get('/api/pedidos/:pedidoId', async (req, res) => {
    try {
        const { pedidoId } = req.params;

        const request = new sql.Request();
        request.input('pedidoId', sql.Int, pedidoId);

        // Obtener datos del pedido
        const pedidoResult = await request.query(`
            SELECT 
                p.*,
                u.username_usuario,
                u.email_usuario
            FROM pedidos p
            INNER JOIN usuarios u ON p.id_usuario = u.id_usuario
            WHERE p.id_pedido = @pedidoId
        `);

        if (pedidoResult.recordset.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Pedido no encontrado'
            });
        }

        const pedido = pedidoResult.recordset[0];

        // Obtener detalles del pedido
        const detallesResult = await request.query(`
            SELECT 
                dp.*,
                pr.nombre_producto,
                pr.imagen_producto
            FROM detalle_pedido dp
            INNER JOIN productos pr ON dp.id_producto = pr.id_producto
            WHERE dp.id_pedido = @pedidoId
        `);

        res.json({
            success: true,
            pedido: pedido,
            detalles: detallesResult.recordset
        });

    } catch (error) {
        console.error('Error obteniendo pedido:', error);
        res.status(500).json({
            success: false,
            message: 'Error del servidor'
        });
    }
});

// 📦 PEDIDOS - Obtener todos los pedidos de un usuario
app.get('/api/pedidos/usuario/:userId', async (req, res) => {
    try {
        const { userId } = req.params;

        const request = new sql.Request();
        request.input('userId', sql.Int, userId);

        const result = await request.query(`
            SELECT 
                p.*,
                (SELECT COUNT(*) FROM detalle_pedido WHERE id_pedido = p.id_pedido) as cantidad_productos
            FROM pedidos p
            WHERE p.id_usuario = @userId
            ORDER BY p.fecha_pedido DESC
        `);

        res.json({
            success: true,
            pedidos: result.recordset
        });

    } catch (error) {
        console.error('Error obteniendo pedidos:', error);
        res.status(500).json({
            success: false,
            message: 'Error del servidor'
        });
    }
});



// 📊 DASHBOARD - Estadísticas generales
app.get('/api/dashboard/estadisticas', async (req, res) => {
    try {
        const request = new sql.Request();

        // Total de ventas
        const ventasResult = await request.query(`
            SELECT 
                COUNT(*) as total_pedidos,
                SUM(total_pedido) as total_ventas,
                AVG(total_pedido) as promedio_venta
            FROM pedidos
            WHERE estado_pedido != 'Cancelado'
        `);

        // Ventas del mes actual
        const ventasMesResult = await request.query(`
            SELECT 
                COUNT(*) as pedidos_mes,
                SUM(total_pedido) as ventas_mes
            FROM pedidos
            WHERE MONTH(fecha_pedido) = MONTH(GETDATE())
            AND YEAR(fecha_pedido) = YEAR(GETDATE())
            AND estado_pedido != 'Cancelado'
        `);

        // Total de productos
        const productosResult = await request.query(`
            SELECT 
                COUNT(*) as total_productos,
                SUM(stock_producto) as stock_total
            FROM productos
            WHERE estado_producto = 1
        `);

        // Total de usuarios
        const usuariosResult = await request.query(`
            SELECT COUNT(*) as total_usuarios FROM usuarios
        `);

        // Productos con stock bajo
        const stockBajoResult = await request.query(`
            SELECT COUNT(*) as productos_stock_bajo
            FROM productos
            WHERE stock_producto < 10 AND estado_producto = 1
        `);

        res.json({
            success: true,
            estadisticas: {
                ventas: {
                    total_pedidos: ventasResult.recordset[0].total_pedidos || 0,
                    total_ventas: parseFloat(ventasResult.recordset[0].total_ventas || 0),
                    promedio_venta: parseFloat(ventasResult.recordset[0].promedio_venta || 0),
                    pedidos_mes: ventasMesResult.recordset[0].pedidos_mes || 0,
                    ventas_mes: parseFloat(ventasMesResult.recordset[0].ventas_mes || 0)
                },
                productos: {
                    total: productosResult.recordset[0].total_productos || 0,
                    stock_total: productosResult.recordset[0].stock_total || 0,
                    stock_bajo: stockBajoResult.recordset[0].productos_stock_bajo || 0
                },
                usuarios: {
                    total: usuariosResult.recordset[0].total_usuarios || 0
                }
            }
        });

    } catch (error) {
        console.error('Error obteniendo estadísticas:', error);
        res.status(500).json({
            success: false,
            message: 'Error del servidor'
        });
    }
});

// 📊 DASHBOARD - Productos más vendidos
app.get('/api/dashboard/productos-mas-vendidos', async (req, res) => {
    try {
        const limit = req.query.limit || 10;

        const request = new sql.Request();
        request.input('limit', sql.Int, limit);

        const result = await request.query(`
            SELECT TOP (@limit)
                p.id_producto,
                p.nombre_producto,
                p.imagen_producto,
                p.precio_producto,
                SUM(dp.cantidad) as total_vendido,
                SUM(dp.subtotal) as ingresos_totales,
                COUNT(DISTINCT dp.id_pedido) as num_pedidos
            FROM detalle_pedido dp
            INNER JOIN productos p ON dp.id_producto = p.id_producto
            INNER JOIN pedidos ped ON dp.id_pedido = ped.id_pedido
            WHERE ped.estado_pedido != 'Cancelado'
            GROUP BY p.id_producto, p.nombre_producto, p.imagen_producto, p.precio_producto
            ORDER BY total_vendido DESC
        `);

        res.json({
            success: true,
            productos: result.recordset
        });

    } catch (error) {
        console.error('Error obteniendo productos más vendidos:', error);
        res.status(500).json({
            success: false,
            message: 'Error del servidor'
        });
    }
});

// 📊 DASHBOARD - Ventas por mes (últimos 12 meses)
app.get('/api/dashboard/ventas-por-mes', async (req, res) => {
    try {
        const request = new sql.Request();

        const result = await request.query(`
            SELECT 
                YEAR(fecha_pedido) as año,
                MONTH(fecha_pedido) as mes,
                COUNT(*) as cantidad_pedidos,
                SUM(total_pedido) as total_ventas
            FROM pedidos
            WHERE fecha_pedido >= DATEADD(MONTH, -12, GETDATE())
            AND estado_pedido != 'Cancelado'
            GROUP BY YEAR(fecha_pedido), MONTH(fecha_pedido)
            ORDER BY año, mes
        `);

        res.json({
            success: true,
            ventas: result.recordset
        });

    } catch (error) {
        console.error('Error obteniendo ventas por mes:', error);
        res.status(500).json({
            success: false,
            message: 'Error del servidor'
        });
    }
});

// 📊 DASHBOARD - Ventas por categoría
app.get('/api/dashboard/ventas-por-categoria', async (req, res) => {
    try {
        const request = new sql.Request();

        const result = await request.query(`
            SELECT 
                c.nombre_categoria,
                COUNT(DISTINCT dp.id_pedido) as num_pedidos,
                SUM(dp.cantidad) as total_vendido,
                SUM(dp.subtotal) as ingresos_totales
            FROM detalle_pedido dp
            INNER JOIN productos p ON dp.id_producto = p.id_producto
            LEFT JOIN categorias c ON p.id_categoria = c.id_categoria
            INNER JOIN pedidos ped ON dp.id_pedido = ped.id_pedido
            WHERE ped.estado_pedido != 'Cancelado'
            GROUP BY c.nombre_categoria
            ORDER BY ingresos_totales DESC
        `);

        res.json({
            success: true,
            categorias: result.recordset
        });

    } catch (error) {
        console.error('Error obteniendo ventas por categoría:', error);
        res.status(500).json({
            success: false,
            message: 'Error del servidor'
        });
    }
});

// 📊 DASHBOARD - Pedidos recientes
app.get('/api/dashboard/pedidos-recientes', async (req, res) => {
    try {
        const limit = req.query.limit || 10;

        const request = new sql.Request();
        request.input('limit', sql.Int, limit);

        const result = await request.query(`
            SELECT TOP (@limit)
                p.id_pedido,
                p.total_pedido,
                p.estado_pedido,
                p.fecha_pedido,
                p.nombre_completo,
                u.username_usuario,
                (SELECT COUNT(*) FROM detalle_pedido WHERE id_pedido = p.id_pedido) as cantidad_productos
            FROM pedidos p
            INNER JOIN usuarios u ON p.id_usuario = u.id_usuario
            ORDER BY p.fecha_pedido DESC
        `);

        res.json({
            success: true,
            pedidos: result.recordset
        });

    } catch (error) {
        console.error('Error obteniendo pedidos recientes:', error);
        res.status(500).json({
            success: false,
            message: 'Error del servidor'
        });
    }
});

// 📊 DASHBOARD - Métodos de pago más usados
app.get('/api/dashboard/metodos-pago', async (req, res) => {
    try {
        const request = new sql.Request();

        const result = await request.query(`
            SELECT 
                metodo_pago,
                COUNT(*) as cantidad,
                SUM(total_pedido) as total_ventas
            FROM pedidos
            WHERE estado_pedido != 'Cancelado'
            GROUP BY metodo_pago
            ORDER BY cantidad DESC
        `);

        res.json({
            success: true,
            metodos: result.recordset
        });

    } catch (error) {
        console.error('Error obteniendo métodos de pago:', error);
        res.status(500).json({
            success: false,
            message: 'Error del servidor'
        });
    }
});

// 📊 DASHBOARD - Estado de pedidos
app.get('/api/dashboard/estado-pedidos', async (req, res) => {
    try {
        const request = new sql.Request();

        const result = await request.query(`
            SELECT 
                estado_pedido,
                COUNT(*) as cantidad,
                SUM(total_pedido) as total_ventas
            FROM pedidos
            GROUP BY estado_pedido
        `);

        res.json({
            success: true,
            estados: result.recordset
        });

    } catch (error) {
        console.error('Error obteniendo estado de pedidos:', error);
        res.status(500).json({
            success: false,
            message: 'Error del servidor'
        });
    }
});