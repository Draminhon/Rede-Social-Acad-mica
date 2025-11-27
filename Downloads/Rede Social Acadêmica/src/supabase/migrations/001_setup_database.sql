-- ============================================
-- Campus Social - Database Setup
-- ============================================
-- Execute este script no SQL Editor do Supabase
-- Dashboard → SQL Editor → New Query → Copie e execute
-- ============================================

-- 1. Criar tabela KV Store
CREATE TABLE IF NOT EXISTS kv_store_5a4a22cc (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Criar índice para buscas por prefixo (performance)
CREATE INDEX IF NOT EXISTS idx_kv_prefix 
ON kv_store_5a4a22cc(key text_pattern_ops);

-- 3. Criar função de atualização automática de timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 4. Criar trigger para atualizar updated_at automaticamente
DROP TRIGGER IF EXISTS update_kv_store_updated_at ON kv_store_5a4a22cc;
CREATE TRIGGER update_kv_store_updated_at
    BEFORE UPDATE ON kv_store_5a4a22cc
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- 5. Criar bucket de storage (alternativa ao dashboard)
INSERT INTO storage.buckets (id, name, public)
VALUES ('make-5a4a22cc-uploads', 'make-5a4a22cc-uploads', false)
ON CONFLICT (id) DO NOTHING;

-- 6. Configurar policies de storage

-- Permitir upload para usuários autenticados
DROP POLICY IF EXISTS "Authenticated users can upload" ON storage.objects;
CREATE POLICY "Authenticated users can upload"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'make-5a4a22cc-uploads');

-- Permitir leitura para usuários autenticados
DROP POLICY IF EXISTS "Authenticated users can read" ON storage.objects;
CREATE POLICY "Authenticated users can read"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'make-5a4a22cc-uploads');

-- Permitir deletar apenas seus próprios arquivos
DROP POLICY IF EXISTS "Users can delete own files" ON storage.objects;
CREATE POLICY "Users can delete own files"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'make-5a4a22cc-uploads' AND 
  auth.uid()::text = (storage.foldername(name))[1]
);

-- 7. Verificar criação
SELECT 
  'Tabela KV Store criada' as status,
  COUNT(*) as total_keys
FROM kv_store_5a4a22cc;

SELECT 
  'Bucket de storage criado' as status,
  name,
  public
FROM storage.buckets
WHERE id = 'make-5a4a22cc-uploads';

-- ============================================
-- Setup completo! ✅
-- ============================================
-- Próximos passos:
-- 1. Execute o seed: 
--    curl https://seu-projeto.supabase.co/functions/v1/server/make-server-5a4a22cc/seed
-- 2. Verifique se há dados:
--    SELECT * FROM kv_store_5a4a22cc LIMIT 10;
-- ============================================
