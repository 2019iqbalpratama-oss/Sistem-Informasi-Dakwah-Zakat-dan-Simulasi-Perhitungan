-- 002_align_schema_and_indexes.sql
-- Penyelarasan skema, indeks B-Tree (slug/kategori/created_at), dan indeks GIN Full-Text Search pada faq_zakat

-- Penyelarasan kolom kategori_slug pada faq_zakat untuk endpoint /api/v1/faq/kategori
ALTER TABLE faq_zakat
  ADD COLUMN IF NOT EXISTS kategori_slug VARCHAR(120);

-- Pastikan urutan mustahik berada pada rentang 1..8 (QS. At-Taubah: 60)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'chk_mustahik_urutan_range'
  ) THEN
    ALTER TABLE mustahik_zakat
      ADD CONSTRAINT chk_mustahik_urutan_range CHECK (urutan BETWEEN 1 AND 8);
  END IF;
END $$;

-- Indeks B-Tree pada edukasi_zakat (slug, kategori, created_at)
CREATE INDEX IF NOT EXISTS idx_edukasi_zakat_slug
  ON edukasi_zakat USING btree (slug);

CREATE INDEX IF NOT EXISTS idx_edukasi_zakat_kategori
  ON edukasi_zakat USING btree (kategori);

CREATE INDEX IF NOT EXISTS idx_edukasi_zakat_created_at
  ON edukasi_zakat USING btree (created_at DESC);

-- Indeks B-Tree pada panduan_zakat dan niat_zakat
CREATE INDEX IF NOT EXISTS idx_panduan_zakat_jenis
  ON panduan_zakat USING btree (jenis);

CREATE INDEX IF NOT EXISTS idx_panduan_zakat_created_at
  ON panduan_zakat USING btree (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_niat_zakat_jenis
  ON niat_zakat USING btree (jenis);

-- Indeks B-Tree pada faq_zakat (kategori, kategori_slug, created_at)
CREATE INDEX IF NOT EXISTS idx_faq_zakat_kategori
  ON faq_zakat USING btree (kategori);

CREATE INDEX IF NOT EXISTS idx_faq_zakat_kategori_slug
  ON faq_zakat USING btree (kategori_slug);

CREATE INDEX IF NOT EXISTS idx_faq_zakat_created_at
  ON faq_zakat USING btree (created_at DESC);

-- Indeks B-Tree pada simulasi_zakat (created_at)
CREATE INDEX IF NOT EXISTS idx_simulasi_zakat_created_at
  ON simulasi_zakat USING btree (created_at DESC);

-- Indeks GIN Full-Text Search pada faq_zakat untuk pencarian cepat (/api/v1/faq/search)
CREATE INDEX IF NOT EXISTS idx_faq_zakat_fts
  ON faq_zakat USING gin (
    to_tsvector(
      'indonesian',
      COALESCE(pertanyaan, '') || ' ' || COALESCE(jawaban, '') || ' ' || COALESCE(kategori, '')
    )
  );
