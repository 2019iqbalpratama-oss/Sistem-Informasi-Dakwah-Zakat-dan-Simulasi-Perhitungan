-- 008_cleanup_legacy_faq_index.sql
-- Pembersihan indeks GIN lama ('indonesian') dari migrasi 002 sesuai rekomendasi optimasi QA Fase 4,
-- menyisakan 1 indeks GIN aktif idx_faq_zakat_fts_simple ('simple') yang selaras dengan FaqModel.search().

DROP INDEX IF EXISTS idx_faq_zakat_fts;
