-- 007_faq_fts_and_rujukan.sql
-- Penyelarasan kolom faq_zakat (slug, rujukan_dalil, urutan), indeks GIN FTS ('simple'),
-- dan penyelarasan kolom rujukan_syariah untuk 8 rujukan kitab fiqh, Fatwa MUI & regulasi RI.

ALTER TABLE faq_zakat
  ADD COLUMN IF NOT EXISTS slug VARCHAR(180),
  ADD COLUMN IF NOT EXISTS rujukan_dalil VARCHAR(255) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS urutan SMALLINT NOT NULL DEFAULT 0;

CREATE UNIQUE INDEX IF NOT EXISTS uq_faq_zakat_slug
  ON faq_zakat (slug);

CREATE INDEX IF NOT EXISTS idx_faq_zakat_urutan
  ON faq_zakat USING btree (urutan ASC, id ASC);

CREATE INDEX IF NOT EXISTS idx_faq_zakat_kategori_lower
  ON faq_zakat USING btree (LOWER(kategori));

-- Indeks GIN Full-Text Search konfigurasi 'simple' sesuai spesifikasi Fase 4
CREATE INDEX IF NOT EXISTS idx_faq_zakat_fts_simple
  ON faq_zakat USING gin (
    to_tsvector(
      'simple',
      COALESCE(pertanyaan, '') || ' ' || COALESCE(jawaban, '') || ' ' || COALESCE(rujukan_dalil, '')
    )
  );

-- Penyelarasan kolom tambahan pada rujukan_syariah
ALTER TABLE rujukan_syariah
  ADD COLUMN IF NOT EXISTS kategori VARCHAR(100) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS penulis VARCHAR(180) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS tahun VARCHAR(40) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS urutan SMALLINT NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS idx_rujukan_syariah_urutan
  ON rujukan_syariah USING btree (urutan ASC, id ASC);
