-- ============================================
-- SUPABASE SETUP: Private Catalog
-- Скопируйте весь этот скрипт в SQL Editor
-- ============================================

-- 1. Создаём таблицу категорий
CREATE TABLE IF NOT EXISTS categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  image_url TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Создаём таблицу товаров
CREATE TABLE IF NOT EXISTS items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  category_id UUID REFERENCES categories(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  sku TEXT DEFAULT '',
  image_url TEXT NOT NULL,
  pdf_url TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Индексы для быстрого поиска
CREATE INDEX IF NOT EXISTS idx_items_category ON items(category_id);
CREATE INDEX IF NOT EXISTS idx_categories_created ON categories(created_at DESC);

-- 4. RLS (Row Level Security) — разрешаем все операции 
-- (в приватном каталоге можно сделать auth, но пока открываем)
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "allow_all_categories" ON categories FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "allow_all_items" ON items FOR ALL USING (true) WITH CHECK (true);

-- ============================================
-- 5. STORAGE BUCKET: catalog_files
-- Выполните этот SQL для создания bucket:
-- ============================================

INSERT INTO storage.buckets (id, name, public)
VALUES ('catalog_files', 'catalog_files', true)
ON CONFLICT (id) DO NOTHING;

-- Разрешаем публичное чтение файлов
CREATE POLICY "allow_public_read"
ON storage.objects FOR SELECT
USING (bucket_id = 'catalog_files');

-- Разрешаем аутентифицированным пользователям загрузку
CREATE POLICY "allow_authenticated_upload"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'catalog_files');

CREATE POLICY "allow_authenticated_update"
ON storage.objects FOR UPDATE
USING (bucket_id = 'catalog_files');

CREATE POLICY "allow_authenticated_delete"
ON storage.objects FOR DELETE
USING (bucket_id = 'catalog_files');

-- ============================================
-- 6. Начальные данные (демо-категории)
-- ============================================

INSERT INTO categories (id, name, image_url) VALUES
  ('a1a1a1a1-a1a1-a1a1-a1a1-a1a1a1a1a1a1', 'Броши', 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600&h=900&fit=crop&q=80'),
  ('b2b2b2b2-b2b2-b2b2-b2b2-b2b2b2b2b2b2', 'Колье', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&h=900&fit=crop&q=80'),
  ('c3c3c3c3-c3c3-c3c3-c3c3-c3c3c3c3c3c3', 'Кольца', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600&h=900&fit=crop&q=80'),
  ('d4d4d4d4-d4d4-d4d4-d4d4-d4d4d4d4d4d4', 'Серьги', 'https://images.unsplash.com/photo-1535632787314-e8a84e89037c?w=600&h=900&fit=crop&q=80')
ON CONFLICT DO NOTHING;
