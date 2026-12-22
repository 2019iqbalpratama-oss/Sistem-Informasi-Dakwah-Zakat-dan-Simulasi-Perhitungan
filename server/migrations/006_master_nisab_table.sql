-- 006_master_nisab_table.sql
-- Tabel master_nisab (Roadmap V2.1) untuk menyimpan acuan harga emas & beras resmi
-- beserta sumber_acuan dan updated_at sesuai SK Ketua BAZNAS RI & Fatwa MUI No. 3 Tahun 2003.

CREATE TABLE IF NOT EXISTS master_nisab (
  id SERIAL PRIMARY KEY,
  kode VARCHAR(60) NOT NULL UNIQUE,
  nama VARCHAR(150) NOT NULL,
  nilai BIGINT NOT NULL CHECK (nilai > 0),
  satuan VARCHAR(40) NOT NULL,
  sumber_acuan VARCHAR(255) NOT NULL,
  keterangan TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_master_nisab_kode
  ON master_nisab USING btree (kode);
