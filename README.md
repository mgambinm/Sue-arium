🌙 Sueñarium

Donde tus sueños descansan cuando el sol despierta.

Sueñarium es una aplicación FullStack creada para registrar y explorar experiencias oníricas.
Permite guardar sueños, clasificarlos, calificarlos y consultarlos en una interfaz inmersiva diseñada para no romper la atmósfera nocturna de la aplicación.

La aplicación prioriza privacidad, estética y simplicidad, ofreciendo un espacio personal donde tus sueños pueden quedar registrados antes de que se desvanezcan.

✨ Características
📝 Registro de sueños

Guarda cada sueño con:

Título
Descripción detallada
Soporte para múltiples párrafos
🧠 Clasificación de sueños

Cada sueño puede clasificarse como:

🌙 Sueño normal
⚡ Pesadilla
✨ Sueño lúcido

Esto permite organizar y filtrar fácilmente las experiencias.

⭐ Sistema de valoración

Cada registro puede valorarse del 1 al 5, permitiendo indicar:

intensidad
claridad
impacto emocional
🔐 Autenticación segura

Sistema completo de:

Registro
Login
Protección de rutas

Implementado mediante JSON Web Tokens (JWT).

🎨 Interfaz inmersiva

Sueñarium utiliza un diseño moderno con:

Dark Mode
Glassmorphism
Animaciones suaves
Modal de lectura sin distracciones

El objetivo es crear una experiencia visual relajante y coherente con la temática del proyecto.

🛠️ Stack Tecnológico
🎨 Frontend
React.js – Biblioteca para construir la interfaz
Tailwind CSS – Estilos modernos y responsive
Axios – Comunicación con la API
Lucide React – Iconografía minimalista
🧠 Backend
Node.js – Entorno de ejecución
Express.js – Framework para la API REST
JWT (JSON Web Tokens) – Autenticación
Prisma ORM – Gestión de base de datos
SQLite – Base de datos ligera (migrable a PostgreSQL)
📂 Estructura del Proyecto
suenarium
│
├── cliente
│   ├── src
│   │   ├── components
│   │   ├── pages
│   │   ├── services
│   │   └── App.js
│
├── servidor
│   ├── routes
│   ├── controllers
│   ├── middleware
│   ├── prisma
│   └── server.js
│
└── README.md
🚀 Instalación
1️⃣ Clonar el repositorio
git clone https://github.com/tuusuario/suenarium.git
cd suenarium
2️⃣ Configurar el backend
cd servidor
npm install

Inicializar la base de datos con Prisma:

npx prisma migrate dev --name init

Iniciar el servidor:

npm start

El backend se ejecutará en:

http://localhost:3000
3️⃣ Configurar el frontend

Abrir una nueva terminal:

cd cliente
npm install
npm start

La aplicación se abrirá automáticamente en:

http://localhost:3000
🔒 Seguridad

La aplicación utiliza JWT para la autenticación, permitiendo:

protección de rutas
gestión segura de sesiones
almacenamiento de tokens en cliente
🌌 Futuras mejoras

Algunas ideas para próximas versiones:

📅 calendario de sueños
🔎 buscador y filtros avanzados
📊 estadísticas de sueños
🌙 análisis de patrones oníricos
☁️ deploy en la nube
📱 versión responsive optimizada
👨‍💻 Autor

Desarrollado por Miguel Gambín Martínez

Este proyecto representa un paso importante en mi aprendizaje como desarrollador FullStack
