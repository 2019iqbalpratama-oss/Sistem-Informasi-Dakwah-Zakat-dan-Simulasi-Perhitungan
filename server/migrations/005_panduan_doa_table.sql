-- 005_panduan_doa_table.sql
-- Tabel terpadu panduan_doa (Roadmap V2.1) untuk menyimpan 12 item:
-- 4 tata_cara (audio_url = NULL) + 5 niat + 3 doa (8 path audio /audio/*.mp3)

CREATE TABLE IF NOT EXISTS panduan_doa (
  id SERIAL PRIMARY KEY,
  slug VARCHAR(180) NOT NULL UNIQUE,
  jenis VARCHAR(30) NOT NULL CHECK (jenis IN ('tata_cara', 'niat', 'doa')),
  sub_jenis VARCHAR(60),
  urutan SMALLINT NOT NULL DEFAULT 0,
  judul VARCHAR(255) NOT NULL,
  ringkasan TEXT NOT NULL DEFAULT '',
  deskripsi TEXT NOT NULL DEFAULT '',
  teks_arab TEXT NOT NULL DEFAULT '',
  latin TEXT NOT NULL DEFAULT '',
  terjemahan TEXT NOT NULL DEFAULT '',
  catatan_adab TEXT NOT NULL DEFAULT '',
  langkah JSONB NOT NULL DEFAULT '[]'::jsonb,
  audio_url VARCHAR(255),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_panduan_doa_jenis
  ON panduan_doa USING btree (jenis);

CREATE INDEX IF NOT EXISTS idx_panduan_doa_urutan
  ON panduan_doa USING btree (jenis, urutan ASC, id ASC);
