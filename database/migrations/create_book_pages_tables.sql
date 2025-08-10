-- Migração para criar tabelas de páginas de livros e índice
-- Execute este script no Supabase SQL Editor

-- Tabela para armazenar páginas processadas dos livros
CREATE TABLE IF NOT EXISTS book_pages (
    id BIGSERIAL PRIMARY KEY,
    book_id BIGINT NOT NULL REFERENCES livros(id) ON DELETE CASCADE,
    page_number INTEGER NOT NULL,
    content TEXT NOT NULL,
    type VARCHAR(50) DEFAULT 'text',
    extracted_from VARCHAR(100) DEFAULT 'manual',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Índices para performance
    UNIQUE(book_id, page_number)
);

-- Tabela para índice/sumário dos livros
CREATE TABLE IF NOT EXISTS book_toc (
    id BIGSERIAL PRIMARY KEY,
    book_id BIGINT NOT NULL REFERENCES livros(id) ON DELETE CASCADE,
    title VARCHAR(500) NOT NULL,
    start_page INTEGER NOT NULL,
    end_page INTEGER NOT NULL,
    level INTEGER DEFAULT 1,
    parent_id BIGINT REFERENCES book_toc(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Índices para performance
    UNIQUE(book_id, title)
);

-- Índices para melhor performance
CREATE INDEX IF NOT EXISTS idx_book_pages_book_id ON book_pages(book_id);
CREATE INDEX IF NOT EXISTS idx_book_pages_page_number ON book_pages(page_number);
CREATE INDEX IF NOT EXISTS idx_book_toc_book_id ON book_toc(book_id);
CREATE INDEX IF NOT EXISTS idx_book_toc_level ON book_toc(level);

-- Políticas RLS (Row Level Security)
ALTER TABLE book_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE book_toc ENABLE ROW LEVEL SECURITY;

-- Política para book_pages - todos podem ler, apenas admins podem modificar
CREATE POLICY "book_pages_select_policy" ON book_pages
    FOR SELECT USING (true);

CREATE POLICY "book_pages_insert_policy" ON book_pages
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM auth.users 
            WHERE auth.users.id = auth.uid() 
            AND auth.users.raw_user_meta_data->>'role' = 'admin'
        )
    );

CREATE POLICY "book_pages_update_policy" ON book_pages
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM auth.users 
            WHERE auth.users.id = auth.uid() 
            AND auth.users.raw_user_meta_data->>'role' = 'admin'
        )
    );

CREATE POLICY "book_pages_delete_policy" ON book_pages
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM auth.users 
            WHERE auth.users.id = auth.uid() 
            AND auth.users.raw_user_meta_data->>'role' = 'admin'
        )
    );

-- Política para book_toc - todos podem ler, apenas admins podem modificar
CREATE POLICY "book_toc_select_policy" ON book_toc
    FOR SELECT USING (true);

CREATE POLICY "book_toc_insert_policy" ON book_toc
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM auth.users 
            WHERE auth.users.id = auth.uid() 
            AND auth.users.raw_user_meta_data->>'role' = 'admin'
        )
    );

CREATE POLICY "book_toc_update_policy" ON book_toc
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM auth.users 
            WHERE auth.users.id = auth.uid() 
            AND auth.users.raw_user_meta_data->>'role' = 'admin'
        )
    );

CREATE POLICY "book_toc_delete_policy" ON book_toc
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM auth.users 
            WHERE auth.users.id = auth.uid() 
            AND auth.users.raw_user_meta_data->>'role' = 'admin'
        )
    );

-- Função para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger para atualizar updated_at em book_pages
CREATE TRIGGER update_book_pages_updated_at 
    BEFORE UPDATE ON book_pages 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Comentários para documentação
COMMENT ON TABLE book_pages IS 'Armazena o conteúdo processado das páginas dos livros';
COMMENT ON COLUMN book_pages.book_id IS 'Referência ao livro na tabela livros';
COMMENT ON COLUMN book_pages.page_number IS 'Número da página no livro';
COMMENT ON COLUMN book_pages.content IS 'Conteúdo textual da página';
COMMENT ON COLUMN book_pages.type IS 'Tipo de conteúdo (text, image, etc.)';
COMMENT ON COLUMN book_pages.extracted_from IS 'Origem da extração (pdf, epub, manual, generated)';

COMMENT ON TABLE book_toc IS 'Índice/sumário dos livros';
COMMENT ON COLUMN book_toc.book_id IS 'Referência ao livro na tabela livros';
COMMENT ON COLUMN book_toc.title IS 'Título do capítulo/seção';
COMMENT ON COLUMN book_toc.start_page IS 'Página inicial do capítulo';
COMMENT ON COLUMN book_toc.end_page IS 'Página final do capítulo';
COMMENT ON COLUMN book_toc.level IS 'Nível hierárquico (1=capítulo, 2=seção, etc.)';
COMMENT ON COLUMN book_toc.parent_id IS 'Referência ao capítulo pai (para subseções)'; 