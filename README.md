🌙 SUEÑARIUM

Sueñarium es una aplicación FullStack diseñada para capturar el rastro de tus experiencias oníricas.
Es un espacio personal, seguro y estético donde puedes registrar, puntuar y categorizar tus sueños antes de que el alba los borre.

"Donde tus sueños descansan cuando el sol despierta."

✨ Características Principales
📝 Registro Detallado

Guarda el título y la descripción completa de tus sueños con soporte para múltiples párrafos.

🧠 Categorización Inteligente

Clasifica tus sueños como:

🌙 Normales
⚡ Pesadillas
✨ Sueños Lúcidos

Con etiquetas visuales claras.

⭐ Sistema de Rating

Califica la intensidad o claridad del sueño del 1 al 5.

🔐 Seguridad y Privacidad

Sistema completo de Login / Registro con protección de rutas mediante JWT (JSON Web Tokens).

🎨 Interfaz Inmersiva

Diseño Dark Mode moderno utilizando Glassmorphism y animaciones suaves.

📖 Lectura Enfoque

Modal interactivo para leer tus sueños en pantalla completa sin distracciones.

🛠️ Stack Tecnológico

Este proyecto ha sido desarrollado por Miguel Gambín Martínez integrando las siguientes tecnologías.

🎨 Frontend (Cliente)
React.js – Biblioteca para construir la interfaz de usuario
Tailwind CSS – Framework de estilos moderno y responsivo
Axios – Cliente HTTP para comunicarse con la API
Lucide React – Iconos vectoriales modernos
🧠 Backend (Servidor)
Node.js – Entorno de ejecución
Express.js – Framework para construir la API REST
JSON Web Tokens (JWT) – Autenticación segura
Prisma ORM – Gestión de base de datos
SQLite – Base de datos ligera (migrable fácilmente a PostgreSQL)
🚀 Instalación y Uso Local
1️⃣ Requisitos Previos

Debes tener instalado:

Node.js (v16 o superior)
https://nodejs.org/
Un editor de código (recomendado VS Code)
2️⃣ Clonar el proyecto
git clone https://github.com/tuusuario/suenarium.git
cd suenarium
3️⃣ Configurar el Backend

Entrar en la carpeta del servidor:

cd servidor

Instalar dependencias:

npm install

Configurar la base de datos con Prisma:

npx prisma migrate dev --name init

Iniciar el servidor:

npm start

El servidor se ejecutará en:

http://localhost:3000
4️⃣ Configurar el Frontend

Abrir una nueva terminal y entrar en la carpeta del cliente:

cd cliente

Instalar dependencias:

npm install

Iniciar la aplicación:

npm start

La web se abrirá automáticamente en:

http://localhost:3000
📂 Estructura del Proyecto
Sueñarium
│
├── servidor/
│   ├── routes/
│   ├── controllers/
│   ├── middleware/
│   ├── prisma/
│   └── server.js
│
├── cliente/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── App.js
│
└── README.md
Descripción

/servidor

Contiene:

API REST
autenticación
lógica de negocio
configuración de Prisma

/cliente

Contiene:

componentes de React
estilos con Tailwind
lógica de interfaz

/prisma

Define el esquema de base de datos y migraciones.

👨‍💻 Autor

Desarrollado con dedicación por Miguel Gambín Martínez.

Este proyecto representa un hito en mi aprendizaje como desarrollador FullStack