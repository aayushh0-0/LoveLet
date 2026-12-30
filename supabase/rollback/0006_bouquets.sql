-- Rollback for 0006_bouquets.sql
-- Apply only if you need to remove the bouquet share table.

DROP FUNCTION IF EXISTS public.get_bouquet(uuid);
DROP FUNCTION IF EXISTS public.create_bouquet(jsonb, text, integer, integer, text, text, text);
DROP POLICY IF EXISTS bouquets_insert_anon ON public.bouquets;
DROP TABLE IF EXISTS public.bouquets;
