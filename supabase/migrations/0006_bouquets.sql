-- LoveLet Pick Your Blooms: public bouquet shares.
-- Does not alter letters, profiles, templates, media, or authentication.

CREATE TABLE IF NOT EXISTS public.bouquets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  flowers jsonb NOT NULL,
  greenery text NOT NULL,
  seed integer NOT NULL,
  layout_version integer NOT NULL,
  recipient text NOT NULL DEFAULT '',
  message text NOT NULL DEFAULT '',
  sender text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT bouquets_flowers_array CHECK (jsonb_typeof(flowers) = 'array'),
  CONSTRAINT bouquets_flower_count CHECK (jsonb_array_length(flowers) BETWEEN 6 AND 10),
  CONSTRAINT bouquets_flowers_allowed CHECK (
    flowers <@ '["orchid","tulip","carnation","anemone","peony","gerbera","ranunculus","sunflower","lily","daisy","camellia","rose"]'::jsonb
  ),
  CONSTRAINT bouquets_greenery_allowed CHECK (
    greenery IN ('broad-leaves', 'round-leaf', 'feathery')
  ),
  CONSTRAINT bouquets_layout_version_positive CHECK (layout_version >= 1),
  CONSTRAINT bouquets_recipient_length CHECK (char_length(recipient) <= 60),
  CONSTRAINT bouquets_message_length CHECK (char_length(message) <= 480),
  CONSTRAINT bouquets_sender_length CHECK (char_length(sender) <= 60)
);

ALTER TABLE public.bouquets ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.bouquets FROM PUBLIC, anon, authenticated;
GRANT INSERT ON TABLE public.bouquets TO anon, authenticated;

CREATE POLICY bouquets_insert_anon
  ON public.bouquets
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE OR REPLACE FUNCTION public.create_bouquet(
  p_flowers jsonb,
  p_greenery text,
  p_seed integer,
  p_layout_version integer,
  p_recipient text,
  p_message text,
  p_sender text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_id uuid;
BEGIN
  INSERT INTO public.bouquets (
    flowers,
    greenery,
    seed,
    layout_version,
    recipient,
    message,
    sender
  )
  VALUES (
    p_flowers,
    p_greenery,
    p_seed,
    p_layout_version,
    COALESCE(p_recipient, ''),
    COALESCE(p_message, ''),
    COALESCE(p_sender, '')
  )
  RETURNING id INTO new_id;

  RETURN new_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_bouquet(p_id uuid)
RETURNS TABLE (
  id uuid,
  flowers jsonb,
  greenery text,
  seed integer,
  layout_version integer,
  recipient text,
  message text,
  sender text,
  created_at timestamptz
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    b.id,
    b.flowers,
    b.greenery,
    b.seed,
    b.layout_version,
    b.recipient,
    b.message,
    b.sender,
    b.created_at
  FROM public.bouquets AS b
  WHERE b.id = p_id
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.create_bouquet(jsonb, text, integer, integer, text, text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.get_bouquet(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_bouquet(jsonb, text, integer, integer, text, text, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_bouquet(uuid) TO anon, authenticated;
