-- Queue numbers start at 230: the owner chose to renumber the whole queue (rank 1 -> 230). Rows and grants are unchanged.
CREATE OR REPLACE FUNCTION public.join_presale_queue_consented(p_artist text, p_email text, p_lang text, p_consent_version text)
 RETURNS TABLE(queue_position integer, entry_id bigint)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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

  INSERT INTO presale_queue AS q (artist, email, lang, consent_at, consent_version)
  VALUES (p_artist, v_email, CASE WHEN p_lang = 'en' THEN 'en' ELSE 'ru' END, now(), p_consent_version)
  ON CONFLICT (artist, email) DO UPDATE
    SET consent_at = now(), consent_version = EXCLUDED.consent_version
    WHERE q.consent_at IS NULL;

  SELECT q.id INTO v_id FROM presale_queue q WHERE q.artist = p_artist AND q.email = v_email;

  RETURN QUERY
    SELECT (229 + count(*))::integer, v_id
    FROM presale_queue q
    WHERE q.artist = p_artist AND q.id <= v_id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.join_presale_queue(p_artist text, p_email text, p_lang text DEFAULT 'ru'::text)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
  RETURN 229 + (SELECT count(*) FROM presale_queue WHERE artist = p_artist AND id <= v_id);
END;
$function$;