# Gestor de Frota

MVP mobile-first para controle de custos e lucratividade de frotas de aluguel.
Responde à pergunta: **"este veículo está se pagando?"**.

## Stack
- React 18 + Vite
- Tailwind CSS
- Supabase (PostgreSQL, schema `gestor`)
- Zustand (estado global)
- React Router
- Lucide React (ícones)
- Docker + Nginx (deploy)

---

## 1. Banco de dados (Supabase)
1. Crie um projeto no [Supabase](https://supabase.com).
2. Abra **SQL Editor** e rode o conteúdo de `supabase/schema.sql` (cria o schema `gestor`).
3. **Project Settings → API → Data API → Exposed schemas**: adicione `gestor` à lista.
   Sem isso o PostgREST não enxerga as tabelas.
4. Copie `Project URL` e `anon key` (Project Settings → API) para o `.env`.

---

## 2. Desenvolvimento local

```bash
npm install
cp .env.example .env   # preencha VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY
npm run dev            # http://localhost:5173
```

---

## 3. Deploy em VPS via Docker

A imagem é multi-stage: Node faz o build do Vite, Nginx serve o `dist/` na porta 80
com SPA fallback (`try_files ... /index.html`) e cache longo em `/assets/`.

> ⚠️ Vite injeta `VITE_*` no **build**. As envs vão para dentro do bundle JS,
> então precisam estar disponíveis no momento do `docker build` (via `--build-arg`
> ou `args:` no compose).

### Opção A — `docker-compose` (recomendado)

Na VPS:

```bash
# 1. Clone o repo
git clone https://github.com/The-Indev/gestor-frota.git
cd gestor-frota

# 2. Crie um .env ao lado do docker-compose.yml
cat > .env <<'EOF'
VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anonima
EOF

# 3. Build + up
docker compose up -d --build

# 4. Verifique
docker compose ps
curl http://localhost:8080/healthz   # -> ok
```

A app fica em `http://SEU-IP:8080`. Aponte um reverse proxy (Nginx Proxy Manager,
Traefik, Caddy) para essa porta se quiser HTTPS + domínio.

### Opção B — `docker build` puro

```bash
docker build \
  --build-arg VITE_SUPABASE_URL="https://SEU-PROJETO.supabase.co" \
  --build-arg VITE_SUPABASE_ANON_KEY="sua-chave-anonima" \
  -t gestor-frota:latest .

docker run -d --name gestor-frota --restart unless-stopped \
  -p 8080:80 gestor-frota:latest
```

### Atualizando após `git pull`

```bash
git pull
docker compose up -d --build   # rebuilda só se mudou
```

### Logs e troubleshooting

```bash
docker compose logs -f web
docker compose exec web sh
```

Erros comuns:
- **Tela branca + 404 em `/assets/*`** → faltou rebuildar após mudar `.env`.
- **`PGRST106` no console** → schema `gestor` não está em *Exposed schemas* no Supabase.
- **CORS** → adicione o domínio da VPS em *Project Settings → API → URL Configuration*.

---

## Estrutura
```
src/
  lib/            # supabase client, cálculos, formatters
  store/          # Zustand (fonte da verdade do front)
  components/     # UI base (BottomSheet, FAB, StatCard...) e forms
  pages/          # Dashboard, VehicleDetail
supabase/
  schema.sql      # rode no editor SQL do Supabase
Dockerfile        # multi-stage Node -> Nginx
nginx.conf        # SPA fallback + cache + healthcheck
docker-compose.yml
```

## Regras de cálculo
- Valores monetários são armazenados como `numeric(12,2)` no Postgres e tratados
  em **centavos** (inteiros) no front para evitar erros de ponto flutuante.
- Lucro Líquido = Receita Paga − (Custos Fixos + Variáveis).
- "Está se pagando?" → indicador verde se lucro > 0, vermelho se < 0.
