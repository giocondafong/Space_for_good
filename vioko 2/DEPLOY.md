# VIOKO — Guía para subir a GitHub

## Pasos exactos desde tu terminal

### 1. Descarga el código
Descarga el zip desde Claude y descomprímelo en tu carpeta de proyectos.

### 2. Abre la terminal en la carpeta vioko/
```bash
cd vioko
```

### 3. Inicializa Git
```bash
git init
git add .
git status          # Verifica que .env NO aparezca
git commit -m "feat: initial VIOKO platform — 42 screens, 14 services, 24 languages, global"
git branch -M main
```

### 4. Crea el repo en GitHub
```bash
# Opción A — Con GitHub CLI (recomendado)
gh repo create vioko --public --source=. --remote=origin --push

# Opción B — Manual
# 1. Ve a github.com → New repository → "vioko" → Public → Create
# 2. Copia la URL y ejecuta:
git remote add origin https://github.com/TU-USUARIO/vioko.git
git push -u origin main
```

### 5. Configura los secretos en GitHub
```bash
gh secret set ANTHROPIC_API_KEY
gh secret set SUPABASE_URL
gh secret set SUPABASE_SERVICE_ROLE_KEY
gh secret set STRIPE_SECRET_KEY
```

### 6. Conecta Vercel
1. Ve a vercel.com → Add New Project
2. Importa tu repo "vioko"
3. Agrega las variables de entorno (mismas del .env.example)
4. Deploy

### Flujo de trabajo diario
```bash
git add .
git commit -m "feat: descripción del cambio"
git push
# Vercel despliega automáticamente
```
