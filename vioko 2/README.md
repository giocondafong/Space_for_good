# VIOKO — Plataforma Global de Matching Científico

> Conectando empresas, investigadores, instituciones e inversionistas con IA semántica — global, desde LATAM.

## Stack Tecnológico

| Capa | Tecnología |
|------|-----------|
| Frontend | React.js + Vite + TailwindCSS |
| Backend | Node.js + Express (ES Modules) |
| Base de datos | Supabase (PostgreSQL + pgvector) |
| IA | Claude API (claude-sonnet-4-20250514) |
| Embeddings | mE5-large (multilingüe, 24 idiomas) |
| Realtime | Supabase Realtime (WebSockets) |
| Pagos | Stripe + Conekta + MercadoPago + Razorpay |
| Deploy | Vercel (frontend + backend serverless) |

## Módulos principales

- **Matching IA** — Embeddings semánticos + similitud de coseno + reranking
- **42 pantallas** — Empresa, Profesional, Institución, Inversionista
- **24 idiomas** — LTR + RTL automático (árabe, hebreo)
- **18 monedas** — Escrow multi-divisa, 6 procesadores de pago
- **87 países** — Compliance GDPR, LFPDPPP, LGPD, CCPA
- **Technology Transfer** — Pipeline 4 etapas + marketplace de patentes
- **Portal inversionistas** — KYC, deal flow, sala de datos, escrow
- **Convenios institucionales** — 47 universidades LATAM, API bidireccional

## Instalación rápida

```bash
# 1. Clonar el repo
git clone https://github.com/TU-USUARIO/vioko.git
cd vioko

# 2. Instalar dependencias
cd frontend && npm install
cd ../backend && npm install

# 3. Configurar variables de entorno
cp backend/.env.example backend/.env
# Edita backend/.env con tus API keys

# 4. Correr en desarrollo
cd frontend && npm run dev        # http://localhost:5173
cd backend && npm run dev         # http://localhost:3000
```

## Variables de entorno requeridas

Ver `backend/.env.example` para la lista completa.

## Contribuir

1. Fork del repo
2. `git checkout -b feat/tu-feature`
3. `git commit -m "feat: descripción"`
4. `git push origin feat/tu-feature`
5. Abre un Pull Request

## Licencia

MIT — Ver LICENSE para más detalles.
