CREATE TABLE public.presale_queue (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  artist text NOT NULL,
  email text NOT NULL,
  lang text NOT NULL DEFAULT 'ru',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX presale_queue_artist_email_idx ON public.presale_queue (artist, email);
GRANT ALL ON public.presale_queue TO service_role;
ALTER TABLE public.presale_queue ENABLE ROW LEVEL SECURITY;

CREATE FUNCTION public.join_presale_queue(p_artist text, p_email text, p_lang text DEFAULT 'ru')
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email text := lower(trim(p_email));
  v_id bigint;
BEGIN
  IF p_artist IS NULL OR p_artist !~ '^[a-z0-9-]{1,60}$' THEN
    RAISE EXCEPTION 'invalid artist';
  END IF;
  IF v_email IS NULL OR length(v_email) > 254 OR v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]{2,}$' THEN
    RAISE EXCEPTION 'invalid email';
  END IF;
  INSERT INTO presale_queue (artist, email, lang)
  VALUES (p_artist, v_email, CASE WHEN p_lang = 'en' THEN 'en' ELSE 'ru' END)
  ON CONFLICT (artist, email) DO NOTHING;
  SELECT id INTO v_id FROM presale_queue WHERE artist = p_artist AND email = v_email;
  RETURN 100 + (SELECT count(*) FROM presale_queue WHERE artist = p_artist AND id <= v_id);
END;
$$;
REVOKE EXECUTE ON FUNCTION public.join_presale_queue(text, text, text) FROM public;
GRANT EXECUTE ON FUNCTION public.join_presale_queue(text, text, text) TO anon, authenticated, service_role;