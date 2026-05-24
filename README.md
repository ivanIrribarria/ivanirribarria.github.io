# Iván Irribarría — Portfolio SDET & AI

Portfolio personal desplegado en GitHub Pages.

## 🚀 Setup en 5 pasos

### 1. Clona o descarga el proyecto
```bash
git clone https://github.com/YOUR_GITHUB_USERNAME/YOUR_GITHUB_USERNAME.github.io
```
O simplemente copia los archivos en el repositorio.

### 2. Configura tu username de GitHub
Edita `js/github.js` y cambia la primera línea:
```js
const GITHUB_USERNAME = 'tu-usuario-real'; // ← aquí
```

### 3. Actualiza tus links de contacto
Busca en `index.html` y `pages/blog.html` los placeholders:
- `YOUR_GITHUB_USERNAME` → tu usuario de GitHub
- `YOUR_LINKEDIN` → tu perfil de LinkedIn (ej: `ivan-irribarria`)

### 4. Personaliza las certificaciones
En `index.html`, busca la sección `#certifications` y edita las tarjetas `.cert-card`.

### 5. Despliega en GitHub Pages
```bash
git add .
git commit -m "init: portfolio SDET"
git push origin main
```
Luego en GitHub → Settings → Pages → Source: `main` branch, `/root`.

Tu portfolio estará en: `https://tu-usuario.github.io`

---

## 📁 Estructura de archivos

```
portfolio/
├── index.html          # Página principal
├── css/
│   └── style.css       # Todos los estilos
├── js/
│   ├── github.js       # GitHub API — carga repos dinámicamente
│   └── main.js         # Navegación, animaciones, formulario
├── pages/
│   └── blog.html       # Página del blog
└── README.md
```

---

## ✉️ Activar el formulario de contacto

### Opción A — Formspree (recomendado)
1. Crea cuenta gratuita en [formspree.io](https://formspree.io)
2. Crea un nuevo form y copia el ID (ej: `xpwzabcd`)
3. En `js/main.js`, busca el comentario `INTEGRACIÓN DE EMAIL` y sustituye el `fetch`:

```js
const res = await fetch('https://formspree.io/f/xpwzabcd', {
  method: 'POST',
  body: new FormData(form),
  headers: { 'Accept': 'application/json' }
});
// Quita la línea de simulación y usa: const success = res.ok;
```

### Opción B — EmailJS
1. Crea cuenta en [emailjs.com](https://emailjs.com)
2. Añade en `index.html` antes del cierre `</body>`:
```html
<script src="https://cdn.jsdelivr.net/npm/@emailjs/browser@3/dist/email.min.js"></script>
```

---

## 🤖 Clasificación de proyectos GitHub

Por defecto, los repos se clasifican automáticamente por keywords en el nombre/descripción:
- **QA / Testing**: repos con palabras como `test`, `selenium`, `appium`, `playwright`...
- **AI / Agents**: repos con `ai`, `agent`, `llm`, `mcp`, `claude`...
- **Tools**: repos con `tool`, `cli`, `script`, `docker`, `ci`...

Para clasificación manual, edita en `js/github.js`:
```js
const AI_REPOS   = ['nombre-de-tu-repo-ai'];
const QA_REPOS   = ['nombre-de-tu-repo-qa'];
const TOOL_REPOS = ['nombre-de-tu-repo-tools'];
```

---

## 📝 Añadir artículos al blog

1. Crea un archivo `pages/tu-articulo.html` (basándote en la estructura del blog)
2. En `pages/blog.html`, descomenta el bloque `.posts-grid` y añade una tarjeta `.post-card`
3. Elimina el bloque `.coming-soon`

---

## 🎨 Personalización de colores

Los colores están definidos como CSS variables en `css/style.css`:
```css
:root {
  --green: #00c896;   /* Acento principal */
  --blue:  #0077ff;   /* Acento secundario */
  --amber: #ef9f27;   /* Acento terciario */
}
```

---

## 📊 Métricas del hero

Edita en `index.html` los valores de las tarjetas `.stat-cell` para reflejar tus datos reales:
- Años de experiencia
- Repos en GitHub (se actualiza automáticamente con la API)
- Proyectos / empresas
- Agentes creados

---

Construido con HTML, CSS vanilla y la GitHub API pública. Sin frameworks, sin dependencias.
