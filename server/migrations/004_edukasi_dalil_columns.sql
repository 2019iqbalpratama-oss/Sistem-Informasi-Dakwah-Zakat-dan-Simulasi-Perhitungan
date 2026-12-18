-- 004_edukasi_dalil_columns.sql
-- Menyelaraskan kolom tabel edukasi_zakat untuk menyimpan 5 artikel ensiklopedia + 8 golongan mustahik
-- beserta teks dalil Arab berharakat, transliterasi Latin, terjemahan Kemenag RI, deskripsi, dan sumber rujukan.

ALTER TABLE edukasi_zakat
  ADD COLUMN IF NOT EXISTS urutan SMALLINT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS isi_dalil_arab TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS dalil_latin TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS terjemahan TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS deskripsi TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS sumber_rujukan VARCHAR(255) NOT NULL DEFAULT '';

ALTER TABLE edukasi_zakat
  ALTER COLUMN ringkasan SET DEFAULT '',
  ALTER COLUMN konten SET DEFAULT '';

CREATE INDEX IF NOT EXISTS idx_edukasi_zakat_urutan
  ON edukasi_zakat USING btree (urutan ASC, id ASC);

CREATE INDEX IF NOT EXISTS idx_edukasi_zakat_kategori_lower
  ON edukasi_zakat USING btree (LOWER(kategori));
