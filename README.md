# 🛒 TOTTO ORIGINALS - Catálogo Web

Sistema de catálogo web profesional para zapatería con panel de administración.

![TOTTO ORIGINALS](https://via.placeholder.com/1200x400/FF6B35/FFFFFF?text=TOTTO+ORIGINALS)

## ✨ Características

### 🏪 Catálogo Público
- **Catálogo de productos** con imágenes, precios y tallas
- **Filtros avanzados** por categoría, marca y precio
- **Búsqueda** en tiempo real
- **Carrito de compras** con persistencia local
- **Proceso de checkout** con formulario de datos
- **Seguimiento de pedidos** por código
- **Diseño responsivo** para móviles y tablets

### 🔧 Panel de Administración
- **Dashboard** con estadísticas en tiempo real
- **Gestión de productos** (CRUD completo)
- **Gestión de categorías** con íconos
- **Gestión de marcas** con logos
- **Gestión de pedidos** con actualización de estados
- **Integración con WhatsApp** para notificaciones
- **Alertas de stock bajo**

---

## 🎯 PROBAR AHORA (Sin configuración)

El proyecto incluye un **MODO DEMO** que funciona inmediatamente:

### Paso 1: Abrir el catálogo
1. Ve a la carpeta `CATALOGO V2` en tu computadora
2. Haz **doble clic** en el archivo `index.html`
3. Se abrirá el catálogo en tu navegador con 12 productos de ejemplo

### Paso 2: Probar el panel de administración
1. Haz **doble clic** en `admin/login.html`
2. Ingresa las credenciales de demo:
   - **Email:** `admin@demo.com`
   - **Password:** `admin123`
3. Clic en **Iniciar Sesión**

> ⚠️ **NOTA:** En modo demo los datos se guardan en tu navegador (localStorage). Si limpias los datos del navegador, se perderán los cambios.

---

## 🚀 INSTALACIÓN COMPLETA (Para producción)

### 📋 Requisitos Previos
- ✅ Navegador web moderno (Chrome, Firefox, Edge)
- ✅ Conexión a internet
- ✅ Cuenta de email para registrarte en los servicios gratuitos

---

## 📝 PASO 1: Crear cuenta en Supabase (Base de datos GRATIS)

### 1.1 Registrarse en Supabase
1. Abre tu navegador y ve a: **https://supabase.com**
2. Clic en el botón **"Start your project"** (verde, arriba a la derecha)
3. Clic en **"Continue with GitHub"** o **"Continue with Email"**
   - Si eliges email: ingresa tu correo y crea una contraseña
4. Verifica tu email si te lo piden

### 1.2 Crear un nuevo proyecto
1. Una vez dentro, clic en **"New Project"**
2. Completa los datos:
   - **Name:** `totto-originals` (o el nombre que quieras)
   - **Database Password:** Crea una contraseña segura (GUÁRDALA)
   - **Region:** Elige el más cercano a ti (ej: South America - São Paulo)
3. Clic en **"Create new project"**
4. ⏳ Espera 2-3 minutos mientras se crea el proyecto

### 1.3 Crear las tablas de la base de datos
1. En el menú izquierdo, clic en **"SQL Editor"** (ícono de código)
2. Clic en **"+ New query"**
3. Abre el archivo `database/schema.sql` de tu proyecto:
   - En tu computadora, navega a: `CATALOGO V2 > database > schema.sql`
   - Abre el archivo con el Bloc de notas
   - Selecciona TODO el contenido (Ctrl + A)
   - Copia (Ctrl + C)
4. Vuelve a Supabase y pega el código (Ctrl + V)
5. Clic en el botón **"Run"** (verde, abajo a la derecha)
6. Deberías ver: "Success. No rows returned" ✅

### 1.4 Obtener las credenciales API
1. En el menú izquierdo, clic en **"Project Settings"** (ícono de engranaje abajo)
2. Clic en **"API"** en el submenú
3. Verás dos datos importantes - **CÓPIALOS EN UN BLOC DE NOTAS:**

```
📌 Project URL: https://xxxxxxxxxx.supabase.co
📌 anon public: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

> ⚠️ **IMPORTANTE:** El "anon public" es una clave larga. Cópiala COMPLETA.

---

## 📝 PASO 2: Configurar tu proyecto

### 2.1 Editar el archivo de configuración
1. En tu computadora, ve a: `CATALOGO V2 > js`
2. Abre el archivo `config.js` con el **Bloc de notas** o **VS Code**
3. Busca estas líneas al inicio del archivo:

```javascript
SUPABASE: {
    url: '',  // Dejar vacío para modo demo
    key: ''   // Dejar vacío para modo demo
},
```

4. Reemplázalas con tus credenciales de Supabase:

```javascript
SUPABASE: {
    url: 'https://TU-PROYECTO.supabase.co',  // ← Pega tu Project URL aquí
    key: 'eyJhbGciOiJIUzI1NiIsInR5cCI...'    // ← Pega tu anon public aquí
},
```

5. **Guarda el archivo** (Ctrl + S)

### 2.2 Verificar que funciona
1. Abre `index.html` en tu navegador
2. Si ves los productos de la base de datos, ¡está funcionando! ✅
3. Si ves los productos demo, revisa que las credenciales estén correctas

---

## 📝 PASO 3: Publicar en Internet GRATIS (Netlify)

### 3.1 Crear cuenta en GitHub
1. Ve a: **https://github.com**
2. Clic en **"Sign up"**
3. Sigue los pasos para crear tu cuenta gratuita
4. Verifica tu email

### 3.2 Subir tu proyecto a GitHub
1. Inicia sesión en GitHub
2. Clic en el botón **"+"** (arriba a la derecha) → **"New repository"**
3. Completa:
   - **Repository name:** `totto-originals`
   - **Description:** Catálogo de zapatería online
   - Marca ✅ **"Public"**
4. Clic en **"Create repository"**
5. En la página que aparece, clic en **"uploading an existing file"**
6. Arrastra TODOS los archivos de la carpeta `CATALOGO V2` al área de carga
7. Espera que suban todos los archivos
8. Abajo, clic en **"Commit changes"**

### 3.3 Crear cuenta en Netlify
1. Ve a: **https://netlify.com**
2. Clic en **"Sign up"**
3. Clic en **"GitHub"** para registrarte con tu cuenta de GitHub
4. Autoriza el acceso

### 3.4 Conectar con tu repositorio
1. En Netlify, clic en **"Add new site"** → **"Import an existing project"**
2. Clic en **"GitHub"**
3. Busca y selecciona tu repositorio `totto-originals`
4. En la configuración:
   - **Branch to deploy:** main
   - **Build command:** (dejar vacío)
   - **Publish directory:** (dejar vacío o poner `.`)
5. Clic en **"Deploy site"**

### 3.5 ¡Tu sitio está en línea! 🎉
1. Espera 1-2 minutos
2. Netlify te dará una URL como: `https://nombre-aleatorio.netlify.app`
3. ¡Comparte esa URL con tus clientes!

### 3.6 (Opcional) Cambiar la URL
1. Ve a **"Site configuration"** → **"Change site name"**
2. Cambia el nombre por algo como: `totto-originals`
3. Tu nueva URL será: `https://totto-originals.netlify.app`

---

## 📝 PASO 4: Configurar un dominio propio (Opcional)

Si quieres usar tu propio dominio como `www.tottooriginals.com`:

1. Compra un dominio en: GoDaddy, Namecheap, Google Domains, etc.
2. En Netlify, ve a **"Domain settings"**
3. Clic en **"Add custom domain"**
4. Sigue las instrucciones para configurar los DNS

---

## 🔧 Solución de Problemas

### ❌ "Los productos no cargan"
- Verifica que las credenciales de Supabase estén correctas en `js/config.js`
- Asegúrate de que ejecutaste el SQL completo en Supabase
- Revisa la consola del navegador (F12 → Console) para ver errores

### ❌ "No puedo iniciar sesión en el admin"
- En modo demo usa: `admin@demo.com` / `admin123`
- Limpia el caché del navegador y prueba de nuevo

### ❌ "El sitio no se ve bien en el celular"
- El diseño es responsivo, debería adaptarse automáticamente
- Prueba limpiar el caché del navegador

### ❌ "Los cambios no se guardan"
- En modo demo, los datos se guardan en localStorage
- Si configuraste Supabase, verifica las credenciales

---

## 📁 Estructura del Proyecto

```
CATALOGO V2/
├── index.html              # Catálogo principal (abrir este archivo)
├── README.md               # Este archivo con instrucciones
├── css/
│   ├── styles.css          # Estilos del catálogo
│   └── animations.css      # Animaciones y efectos
├── js/
│   ├── config.js           # ⚙️ CONFIGURACIÓN (editar este archivo)
│   ├── supabase-client.js  # Conexión a base de datos
│   ├── cart.js             # Carrito de compras
│   └── app.js              # Lógica principal
├── admin/
│   ├── login.html          # Login del administrador
│   ├── dashboard.html      # Panel con estadísticas
│   ├── products.html       # Gestión de productos
│   ├── orders.html         # Gestión de pedidos
│   ├── categories.html     # Gestión de categorías
│   ├── brands.html         # Gestión de marcas
│   ├── css/admin.css       # Estilos del admin
│   └── js/                 # JavaScript del admin
├── database/
│   └── schema.sql          # 📋 SQL para crear tablas en Supabase
└── README.md               # Este archivo
```

---

## ⚙️ Personalización

### Cambiar colores de la tienda
Abre `css/styles.css` y modifica las variables al inicio:

```css
:root {
    --primary-color: #FF6B35;    /* Color principal (naranja) */
    --secondary-color: #1E3A5F;  /* Color secundario (azul) */
    --accent-color: #F7931E;     /* Color de acento */
}
```

### Cambiar nombre de la tienda
Abre `js/config.js` y busca:

```javascript
STORE: {
    name: 'TOTTO ORIGINALS',        // ← Cambia el nombre aquí
    slogan: 'Calzado de Calidad',   // ← Cambia el eslogan aquí
    // ...
}
```

### Cambiar moneda
Abre `js/config.js` y busca:

```javascript
STORE: {
    currency: 'S/',           // ← Símbolo (S/ para soles, $ para dólares)
    currencyCode: 'PEN',      // ← Código ISO (PEN, USD, EUR, etc.)
}
```

### Configurar número de WhatsApp
Abre `js/config.js` y busca:

```javascript
STORE: {
    whatsapp: '+51999999999',  // ← Tu número con código de país
}
```

---

## 📱 Resumen de URLs

| Página | Archivo | Descripción |
|--------|---------|-------------|
| Catálogo | `index.html` | Página principal para clientes |
| Login Admin | `admin/login.html` | Acceso al panel de control |
| Dashboard | `admin/dashboard.html` | Estadísticas y resumen |
| Productos | `admin/products.html` | Agregar/editar/eliminar productos |
| Pedidos | `admin/orders.html` | Ver y gestionar pedidos |
| Categorías | `admin/categories.html` | Gestionar categorías |
| Marcas | `admin/brands.html` | Gestionar marcas |

---

## 🔐 Credenciales de Demo

Para probar el panel de administración sin configurar nada:

| Campo | Valor |
|-------|-------|
| Email | `admin@demo.com` |
| Password | `admin123` |

---

## 📞 Contacto y Soporte

¿Necesitas ayuda? Puedes:
- Revisar la sección de **Solución de Problemas** arriba
- Verificar que seguiste todos los pasos correctamente
- Asegurarte de que las credenciales de Supabase son correctas

---

## 🔧 Tecnologías Utilizadas

- **Frontend:** HTML5, CSS3, JavaScript (ES6+)
- **Base de datos:** Supabase (PostgreSQL) - GRATIS
- **Hosting:** Netlify - GRATIS
- **Íconos:** Font Awesome 6.5.1
- **Fuentes:** Google Fonts (Poppins)

---

Hecho con ❤️ para TOTTO ORIGINALS

## 📁 Estructura del Proyecto

```
CATALOGO V2/
├── index.html              # Catálogo principal
├── css/
│   ├── styles.css          # Estilos principales
│   └── animations.css      # Animaciones
├── js/
│   ├── config.js           # Configuración
│   ├── supabase-client.js  # Cliente de base de datos
│   ├── cart.js             # Carrito de compras
│   └── app.js              # Lógica principal
├── admin/
│   ├── login.html          # Login administrador
│   ├── dashboard.html      # Panel principal
│   ├── products.html       # Gestión de productos
│   ├── orders.html         # Gestión de pedidos
│   ├── categories.html     # Gestión de categorías
│   ├── brands.html         # Gestión de marcas
│   ├── css/
│   │   └── admin.css       # Estilos del admin
│   └── js/
│       ├── admin-common.js # Funciones comunes
│       ├── dashboard.js    # Lógica del dashboard
│       ├── products.js     # Lógica de productos
│       ├── orders.js       # Lógica de pedidos
│       ├── categories.js   # Lógica de categorías
│       └── brands.js       # Lógica de marcas
├── database/
│   └── schema.sql          # Esquema de base de datos
└── README.md               # Este archivo
```

## 🔐 Modo Demo

El sistema incluye un **modo demo** que funciona sin Supabase:

1. Se activa automáticamente si no hay configuración de Supabase
2. Los datos se almacenan en `localStorage`
3. Incluye 12 productos de ejemplo
4. Perfecto para probar antes de configurar la base de datos

### Credenciales de demo
- **Email:** admin@demo.com
- **Password:** admin123

## ⚙️ Configuración Avanzada

### Personalizar colores

Editar las variables CSS en `css/styles.css`:

```css
:root {
    --primary-color: #FF6B35;    /* Naranja */
    --secondary-color: #1E3A5F;  /* Azul oscuro */
    --accent-color: #F7931E;     /* Naranja claro */
    /* ... más variables */
}
```

### Personalizar tallas

Editar en `js/config.js`:

```javascript
SIZES: ['35', '36', '37', '38', '39', '40', '41', '42', '43', '44', '45']
```

### Personalizar moneda

Editar en `js/config.js`:

```javascript
STORE: {
    currency: 'S/',           // Símbolo de moneda
    currencyCode: 'PEN',      // Código ISO
    // ...
}
```

### Configurar WhatsApp

Editar en `js/config.js`:

```javascript
STORE: {
    whatsapp: '+51999999999',  // Tu número de WhatsApp
    // ...
}
```

## 📱 Capturas de Pantalla

### Catálogo Principal
- Vista de productos en grid
- Filtros por categoría y marca
- Carrito de compras flotante

### Panel de Administración
- Dashboard con métricas
- Gestión completa de productos
- Sistema de pedidos con estados

## 🔧 Tecnologías Utilizadas

- **Frontend:** HTML5, CSS3, JavaScript (ES6+)
- **Base de datos:** Supabase (PostgreSQL)
- **Íconos:** Font Awesome 6.5.1
- **Fuentes:** Google Fonts (Poppins)
- **Diseño:** CSS Grid, Flexbox, CSS Variables

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver [LICENSE](LICENSE) para más detalles.

## 🤝 Contribuir

1. Fork el proyecto
2. Crear rama de feature (`git checkout -b feature/NuevaCaracteristica`)
3. Commit cambios (`git commit -m 'Agregar nueva característica'`)
4. Push a la rama (`git push origin feature/NuevaCaracteristica`)
5. Abrir Pull Request

## 📞 Soporte

- **Email:** soporte@tottooriginals.com
- **WhatsApp:** +51 999 999 999
- **Web:** www.tottooriginals.com

---

Hecho con ❤️ para TOTTO ORIGINALS
