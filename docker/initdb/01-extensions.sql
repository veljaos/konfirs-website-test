-- Extensions the platform needs, created once when the cluster is first
-- initialised. pgvector is for semantic search, pg_trgm for fuzzy matching of
-- Serbian text, unaccent for folding diacritics in search.
CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS unaccent;
