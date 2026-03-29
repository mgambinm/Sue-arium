# 🌙 SUEÑARIUM

**Sueñarium** es una aplicación FullStack diseñada para capturar el rastro de tus experiencias oníricas. Es un espacio personal, seguro y estético donde puedes registrar, puntuar y categorizar tus sueños antes de que el alba los borre.

> "Donde tus sueños descansan cuando el sol despierta."

---

## ✨ Características Principales

* **Registro Detallado:** Guarda el título y la descripción completa de tus sueños con soporte para párrafos.
* **Categorización Inteligente:** Clasifica tus registros como *Normales*, *Pesadillas* o *Sueños Lúcidos* con etiquetas visuales.
* **Sistema de Rating:** Califica la intensidad o claridad de tu experiencia del 1 al 5.
* **Seguridad y Privacidad:** Sistema de autenticación completo (Login/Registro) con protección de rutas mediante tokens.
* **Interfaz Inmersiva:** Diseño "Dark Mode" moderno utilizando *Glassmorphism* y animaciones suaves.
* **Lectura Enfoque:** Modal interactivo para leer tus sueños a pantalla completa sin distracciones.

---

## 🛠️ Stack Tecnológico

Este proyecto ha sido desarrollado por **Miguel Gambín Martínez** integrando las siguientes tecnologías:

### 🎨 Frontend (Cliente)
* **React.js:** Biblioteca principal para la interfaz de usuario.
* **Tailwind CSS:** Framework de estilos para un diseño moderno y responsivo.
* **Axios:** Cliente HTTP para la comunicación con la API.
* **Lucide React:** Iconografía vectorial limpia.

### 🧠 Backend (Servidor)
* **Node.js & Express.js:** Entorno de ejecución y framework para la API REST.
* **JSON Web Tokens (JWT):** Estándar para la autenticación segura de usuarios.
* **Prisma ORM:** Mapeador de objetos relacionales para una gestión eficiente de datos.
* **SQLite:** Base de datos relacional ligera (fácil de migrar a PostgreSQL).

---

## 🚀 Guía de Instalación (Uso Local)

Si quieres ejecutar **Sueñarium** en tu propio ordenador, sigue estos pasos:

### 1. Requisitos Previos
* Tener instalado **[Node.js](https://nodejs.org/)** (v16 o superior).
* Un editor de código (recomendado **VS Code**).

### 2. Clonar y Configurar el Backend
```bash
# Entrar en la carpeta del servidor
cd servidor

# Instalar dependencias
npm install

# Configurar la base de datos (Prisma)
npx prisma migrate dev --name init

# Iniciar el servidor
npm start
```
El servidor correrá por defecto en http://localhost:3000.

### 3. Configurar el Frontend
```bash
# En una nueva terminal, entrar en la carpeta del cliente
cd cliente

# Instalar dependencias
npm install

# Iniciar la aplicación web
npm start
```
La web se abrirá automáticamente en http://localhost:3000.

### 📂 Estructura del Proyecto
* /servidor: Contiene la lógica de la API, modelos de Prisma y rutas de autenticación.
* /cliente: Contiene los componentes de React, estilos de Tailwind y la lógica de la interfaz.
* prisma/: Esquema de la base de datos y migraciones.

### 👤 Autor
Desarrollado con dedicación por Miguel Gambín Martínez.
Este proyecto representa un hito en mi aprendizaje como desarrollador FullStack.



