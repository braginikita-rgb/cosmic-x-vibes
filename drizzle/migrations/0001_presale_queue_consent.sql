-- Additive only: nothing is dropped, renamed or rewritten.
-- Existing rows keep NULL consent fields: consent is never attributed to entries made before this change.
ALTER TABLE public.presale_queue
  ADD COLUMN IF NOT EXISTS consent_at timestamptz,
  ADD COLUMN IF NOT EXISTS consent_version text;

COMMENT ON COLUMN public.presale_queue.consent_at IS 'When the visitor ticked the PRE ORDER consent checkbox; NULL for entries made before consent was recorded.';
COMMENT ON COLUMN public.presale_queue.consent_version IS 'Version of the consent wording the visitor accepted.';

-- Server-only entry point: callable with the service role, never from the browser.
CREATE FUNCTION public.join_presale_queue_consented(
  p_artist text,
  p_email text,
  p_lang text,
  p_consent_version text
)
RETURNS TABLE (queue_position integer, entry_id bigint)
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
  IF p_consent_version IS NULL OR p_consent_version !~ '^[a-z0-9._-]{1,40}$' THEN
    RAISE EXCEPTION 'consent required';
  END IF;

  -- A repeat signup keeps its row, and therefore its place; consent is stamped only where none is recorded yet.
  INSERT INTO presale_queue AS q (artist, email, lang, consent_at, consent_version)
  VALUES (p_artist, v_email, CASE WHEN p_lang = 'en' THEN 'en' ELSE 'ru' END, now(), p_consent_version)
  ON CONFLICT (artist, email) DO UPDATE
    SET consent_at = now(), consent_version = EXCLUDED.consent_version
    WHERE q.consent_at IS NULL;

  SELECT q.id INTO v_id FROM presale_queue q WHERE q.artist = p_artist AND q.email = v_email;

  RETURN QUERY
    SELECT (100 + count(*))::integer, v_id
    FROM presale_queue q
    WHERE q.artist = p_artist AND q.id <= v_id;
END;
$$;

REVOKE ALL ON FUNCTION public.join_presale_queue_consented(text, text, text, text) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.join_presale_queue_consented(text, text, text, text) TO service_role;
