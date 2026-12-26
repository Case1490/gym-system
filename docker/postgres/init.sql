-- GymCore — extensiones necesarias en la base de datos.
-- Se ejecuta una sola vez, al crear el volumen de Postgres.

CREATE EXTENSION IF NOT EXISTS citext;      -- email insensible a mayúsculas
CREATE EXTENSION IF NOT EXISTS pg_trgm;     -- búsqueda por nombre de socio
CREATE EXTENSION IF NOT EXISTS btree_gist;  -- constraint de exclusión en memberships / class_sessions
CREATE EXTENSION IF NOT EXISTS unaccent;    -- búsqueda sin tildes

SET TIME ZONE 'UTC';
