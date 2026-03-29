const express = require('express');
const { PrismaClient } = require('@prisma/client');
const cors = require('cors');
require('dotenv').config();

const app = express();
const prisma = new PrismaClient();
const PORT = 3000;

const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// Este es el "Guardia" que revisa el carnet (Token)Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // El token viene como "Bearer [TOKEN]"

  if (!token) return res.status(401).json({ error: "No tienes permiso (Token faltante)" });

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) return res.status(403).json({ error: "Token inválido o expirado" });
    
    // Si el token es bueno, guardamos el ID del usuario en la petición
    req.userId = decoded.userId; 
    next(); // ¡Pasa, tienes permiso!
  });
};


app.use(cors()); // Permite que el frontend se conecte
app.use(express.json()); // Permite que el servidor entienda archivos JSON

// --- RUTAS DE PRUEBA ---

// 1. Ruta de bienvenida (Para saber si el servidor funciona)
app.get('/', (req, res) => {
  res.send('💤 Servidor de DreamLog funcionando');
});

// 1. OBTENER SOLO MIS SUEÑOS
app.get('/dreams', authenticateToken, async (req, res) => {
  try {
    const dreams = await prisma.dream.findMany({
      where: { userId: req.userId } // <--- ¡Filtrado de seguridad!
    });
    res.json(dreams);
  } catch (error) {
    res.status(500).json({ error: "Error al obtener los sueños" });
  }
});

// 2. BORRAR UN SUEÑO ESPECÍFICO
app.delete('/dreams/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;

  try {
    // Primero verificamos que el sueño pertenece al usuario que intenta borrarlo
    const dream = await prisma.dream.findUnique({ where: { id: Number(id) } });

    if (!dream || dream.userId !== req.userId) {
      return res.status(403).json({ error: "No tienes permiso para borrar este sueño" });
    }

    await prisma.dream.delete({ where: { id: Number(id) } });
    res.json({ message: "Sueño eliminado correctamente" });
  } catch (error) {
    res.status(500).json({ error: "No se pudo eliminar el sueño" });
  }
});

// 3. Ruta para crear un sueño de prueba (¡Para estrenar la base de datos!)
app.post('/dreams', authenticateToken, async (req, res) => {
  const { title, content, score, category } = req.body;
  try {
    const newDream = await prisma.dream.create({
      data: {
        title,
        content,
        score,
        category,
        userId: req.userId
      }
    });
    res.json(newDream);
  } catch (error) {
    console.error("❌ ERROR DETECTADO:", error); // Esto imprimirá el error real en tu terminal de VS Code
    res.status(500).json({ 
      error: "No se pudo guardar el sueño",
      detalles: error.message // Esto te mostrará el error en Thunder Client
    });
  }
});

app.post('/register', async (req, res) => {
  const { email, password } = req.body;

  try {
    // 1. Encriptamos la contraseña (el número 10 es la fuerza del cifrado)
    const hashedPassword = await bcrypt.hash(password, 10);

    // 2. Creamos el usuario en la base de datos
    const newUser = await prisma.user.create({
      data: {
        email: email,
        password: hashedPassword,
      },
    });

    res.json({ message: "Usuario creado con éxito", user: { email: newUser.email, id: newUser.id } });
  } catch (error) {
    res.status(400).json({ error: "El email ya existe o los datos son incorrectos" });
  }
});

app.post('/login', async (req, res) => {
  const { email, password } = req.body;

  // 1. Buscamos si el usuario existe
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    return res.status(401).json({ error: "Credenciales incorrectas" });
  }

  // 2. Comparamos la contraseña escrita con la encriptada en la BD
  const passwordCorrect = await bcrypt.compare(password, user.password);

  if (!passwordCorrect) {
    return res.status(401).json({ error: "Credenciales incorrectas" });
  }

  // 3. Si todo es OK, creamos el "Carnet" (Token)
  const token = jwt.sign(
    { userId: user.id }, 
    process.env.JWT_SECRET, 
    { expiresIn: '24h' } // El carnet caduca en un día
  );

  res.json({
    message: "¡Bienvenido de nuevo!",
    token: token,
    user: { id: user.id, email: user.email }
  });
});


// Arrancar el servidor
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});