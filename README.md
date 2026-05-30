# Mis citas

Colección personal de citas de libros. Construido con Astro, almacenado en Markdown, publicado en GitHub Pages.

## Añadir una cita

```bash
npm run nueva-cita
```

Responde las preguntas, escribe la cita, escribe `FIN` en una línea para terminar. El script crea el archivo `.md` automáticamente.

Luego publica:
```bash
git add src/content/citas/
git commit -m "cita: Nombre del libro"
git push
```

GitHub Actions publica el sitio solo.

## Formato de un archivo de cita

Puedes también crear el `.md` a mano en `src/content/citas/`:

```markdown
---
libro: "El nombre del libro"
autor: "Nombre Apellido"
pagina: 42           # opcional
etiquetas: ["filosofía", "vida"]   # opcional
fecha: 2024-01-15
---

Aquí va el texto de la cita.
```

## Configuración inicial (primera vez)

1. Crea un repo en GitHub llamado `biblioteca-citas`
2. En `astro.config.mjs` cambia `TU_USUARIO` por tu usuario de GitHub
3. En Settings del repo → Pages → Source: **GitHub Actions**
4. Haz push → se despliega solo

## Desarrollo local

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # genera dist/
```
# biblioteca-citas
