#!/bin/bash

# ============================================
# Campus Social - Script de Deploy Automatizado
# ============================================
# Executa deploy completo para Supabase + Vercel
# 
# Uso: ./scripts/deploy.sh
# ============================================

set -e  # Para se houver erro

echo "🚀 Campus Social - Deploy Automatizado"
echo "========================================"
echo ""

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Função de log
log_info() {
    echo -e "${GREEN}✓${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}⚠${NC} $1"
}

log_error() {
    echo -e "${RED}✗${NC} $1"
}

# ============================================
# 1. Verificar pré-requisitos
# ============================================
echo "📋 Verificando pré-requisitos..."

if ! command -v supabase &> /dev/null; then
    log_error "Supabase CLI não encontrado. Instale: https://supabase.com/docs/guides/cli"
    exit 1
fi
log_info "Supabase CLI instalado"

if ! command -v vercel &> /dev/null; then
    log_warn "Vercel CLI não encontrado. Instale com: npm install -g vercel"
    echo "   Ou use Netlify: npm install -g netlify-cli"
fi

if ! command -v node &> /dev/null; then
    log_error "Node.js não encontrado. Instale: https://nodejs.org"
    exit 1
fi
log_info "Node.js instalado"

echo ""

# ============================================
# 2. Verificar se está logado no Supabase
# ============================================
echo "🔐 Verificando autenticação..."

if ! supabase projects list &> /dev/null; then
    log_warn "Não autenticado no Supabase. Fazendo login..."
    supabase login
fi
log_info "Autenticado no Supabase"

echo ""

# ============================================
# 3. Obter Project ID
# ============================================
echo "📦 Configurando projeto..."

if [ -z "$SUPABASE_PROJECT_ID" ]; then
    echo "Digite seu Supabase Project ID (encontrado no dashboard):"
    read -r SUPABASE_PROJECT_ID
fi

log_info "Project ID: $SUPABASE_PROJECT_ID"

echo ""

# ============================================
# 4. Linkar projeto local ao Supabase
# ============================================
echo "🔗 Linkando projeto..."

supabase link --project-ref "$SUPABASE_PROJECT_ID" || {
    log_warn "Projeto já linkado ou erro ao linkar"
}

echo ""

# ============================================
# 5. Verificar/Configurar secrets
# ============================================
echo "🔑 Configurando secrets..."

# Verificar se secrets já existem
SECRETS_EXIST=$(supabase secrets list --project-ref "$SUPABASE_PROJECT_ID" 2>&1 || echo "")

if [[ ! $SECRETS_EXIST =~ "GROQ_API_KEY" ]]; then
    log_warn "GROQ_API_KEY não encontrado"
    echo "Digite sua Groq API Key (https://console.groq.com/keys):"
    read -r GROQ_KEY
    supabase secrets set GROQ_API_KEY="$GROQ_KEY" --project-ref "$SUPABASE_PROJECT_ID"
    log_info "GROQ_API_KEY configurado"
else
    log_info "Secrets já configurados"
fi

echo ""

# ============================================
# 6. Deploy Edge Functions
# ============================================
echo "⚡ Deploying Edge Functions..."

supabase functions deploy server --project-ref "$SUPABASE_PROJECT_ID" --no-verify-jwt

if [ $? -eq 0 ]; then
    log_info "Edge Function 'server' deployed com sucesso!"
else
    log_error "Falha ao fazer deploy da Edge Function"
    exit 1
fi

echo ""

# ============================================
# 7. Testar backend
# ============================================
echo "🧪 Testando backend..."

SUPABASE_URL=$(supabase status --project-ref "$SUPABASE_PROJECT_ID" 2>&1 | grep "API URL" | awk '{print $3}')

if [ -z "$SUPABASE_URL" ]; then
    log_warn "Não foi possível obter URL automaticamente"
    echo "Digite a URL do seu projeto (https://xxxxx.supabase.co):"
    read -r SUPABASE_URL
fi

HEALTH_CHECK="${SUPABASE_URL}/functions/v1/server/make-server-5a4a22cc/health"

log_info "Testando: $HEALTH_CHECK"

# Testar health endpoint (sem auth para teste rápido)
RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" "$HEALTH_CHECK" || echo "000")

if [ "$RESPONSE" == "200" ] || [ "$RESPONSE" == "401" ]; then
    log_info "Backend está respondendo (HTTP $RESPONSE)"
else
    log_warn "Backend retornou código inesperado: $RESPONSE"
fi

echo ""

# ============================================
# 8. Popular dados iniciais (seed)
# ============================================
echo "🌱 Populando dados iniciais..."

read -p "Executar seed? (s/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[Ss]$ ]]; then
    SEED_URL="${SUPABASE_URL}/functions/v1/server/make-server-5a4a22cc/seed"
    
    curl -X POST "$SEED_URL" \
        -H "Content-Type: application/json" \
        -s -o /dev/null -w "HTTP %{http_code}\n"
    
    log_info "Seed executado (verifique logs se necessário)"
else
    log_warn "Seed pulado"
fi

echo ""

# ============================================
# 9. Deploy Frontend (Vercel)
# ============================================
echo "🌐 Deploy do Frontend..."

if command -v vercel &> /dev/null; then
    read -p "Fazer deploy do frontend no Vercel? (s/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Ss]$ ]]; then
        # Verificar se já está logado
        if ! vercel whoami &> /dev/null; then
            log_warn "Não autenticado no Vercel. Fazendo login..."
            vercel login
        fi
        
        log_info "Deploying no Vercel..."
        
        # Deploy em produção
        vercel --prod
        
        if [ $? -eq 0 ]; then
            log_info "Frontend deployed com sucesso no Vercel!"
        else
            log_error "Falha ao fazer deploy no Vercel"
        fi
    else
        log_warn "Deploy do frontend pulado"
    fi
else
    log_warn "Vercel CLI não instalado. Deploy do frontend pulado."
    echo "   Instale com: npm install -g vercel"
fi

echo ""

# ============================================
# 10. Resumo final
# ============================================
echo "========================================"
echo "✅ Deploy Concluído!"
echo "========================================"
echo ""
echo "📊 Informações importantes:"
echo ""
echo "Backend URL: ${SUPABASE_URL}/functions/v1/server"
echo "Project ID: $SUPABASE_PROJECT_ID"
echo ""
echo "🔍 Próximos passos:"
echo ""
echo "1. Verifique logs do backend:"
echo "   supabase functions logs server --project-ref $SUPABASE_PROJECT_ID"
echo ""
echo "2. Configure variáveis no Vercel (se ainda não configurou):"
echo "   vercel env add VITE_SUPABASE_URL"
echo "   vercel env add VITE_SUPABASE_ANON_KEY"
echo ""
echo "3. Teste a aplicação:"
echo "   - Login com: maria.silva@universidade.edu / demo123"
echo "   - Crie um post"
echo "   - Verifique se moderação IA funciona"
echo ""
echo "4. Consulte o checklist completo:"
echo "   cat DEPLOY_CHECKLIST.md"
echo ""
echo "========================================"
echo "🎉 Boa sorte com o lançamento!"
echo "========================================"
