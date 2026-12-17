-- Additive only: nothing is dropped, renamed or rewritten; existing queue rows, their numbers and the earlier functions are untouched.
ALTER TABLE public.presale_queue
  ADD COLUMN IF NOT EXISTS unsubscribed_at timestamptz;

COMMENT ON COLUMN public.presale_queue.unsubscribed_at IS 'Set by hand when the person asks by email to stop PRE ORDER emails; no confirmation is sent while it is set.';

-- One row per queue entry: the single confirmation email that entry may receive.
CREATE TABLE public.presale_confirmation_sends (
  entry_id bigint PRIMARY KEY REFERENCES public.presale_queue (id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'sending'
    CHECK (status IN ('sending', 'accepted', 'retry', 'failed', 'uncertain')),
  attempts integer NOT NULL DEFAULT 1,
  reserved_at timestamptz NOT NULL DEFAULT now(),
  accepted_at timestamptz,
  next_attempt_at timestamptz,
  last_error_code text,
  updated_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.presale_confirmation_sends IS 'Reservation and outcome of the PRE ORDER confirmation email, one per queue entry. Server only.';
COMMENT ON COLUMN public.presale_confirmation_sends.accepted_at IS 'When the mail provider accepted the message for delivery.';

-- Row-level security with no policies: only the service role, which bypasses it, can read or write.
ALTER TABLE public.presale_confirmation_sends ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.presale_confirmation_sends FROM public, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.presale_confirmation_sends TO service_role;

-- Atomically reserves the one send for an entry. Returns 'reserved' to exactly one caller;
-- every other caller gets the reason it must not send.
CREATE FUNCTION public.reserve_presale_confirmation(p_entry_id bigint)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_consent_at timestamptz;
  v_unsubscribed_at timestamptz;
  v_reserved boolean;
  v_status text;
BEGIN
  SELECT q.consent_at, q.unsubscribed_at INTO v_consent_at, v_unsubscribed_at
  FROM presale_queue q WHERE q.id = p_entry_id;
  IF NOT FOUND THEN RETURN 'unknown_entry'; END IF;
  IF v_unsubscribed_at IS NOT NULL THEN RETURN 'unsubscribed'; END IF;
  IF v_consent_at IS NULL THEN RETURN 'no_consent'; END IF;

  -- A first send inserts the row; a later one may take it over only after a recorded, retryable
  -- failure, once its waiting time has passed, and at most three times in total.
  INSERT INTO presale_confirmation_sends AS s (entry_id)
  VALUES (p_entry_id)
  ON CONFLICT (entry_id) DO UPDATE
    SET status = 'sending',
        attempts = s.attempts + 1,
        reserved_at = now(),
        next_attempt_at = NULL,
        updated_at = now()
    WHERE s.status = 'retry' AND s.attempts < 3 AND s.next_attempt_at <= now()
  RETURNING true INTO v_reserved;

  IF v_reserved THEN RETURN 'reserved'; END IF;

  SELECT s.status INTO v_status FROM presale_confirmation_sends s WHERE s.entry_id = p_entry_id;
  RETURN CASE v_status WHEN 'retry' THEN 'retry_later' ELSE v_status END;
END;
$$;

-- Records how a reserved send ended. Only a row still marked 'sending' can be completed.
CREATE FUNCTION public.complete_presale_confirmation(
  p_entry_id bigint,
  p_outcome text,
  p_error_code text,
  p_retry_after_seconds integer
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_done boolean;
BEGIN
  IF p_outcome IS NULL OR p_outcome NOT IN ('accepted', 'retry', 'failed', 'uncertain') THEN
    RAISE EXCEPTION 'invalid outcome';
  END IF;

  UPDATE presale_confirmation_sends s
  SET status = p_outcome,
      accepted_at = CASE WHEN p_outcome = 'accepted' THEN now() ELSE s.accepted_at END,
      -- Never sooner than 15 minutes, never later than a day.
      next_attempt_at = CASE WHEN p_outcome = 'retry'
        THEN now() + make_interval(secs => LEAST(GREATEST(COALESCE(p_retry_after_seconds, 0), 900), 86400))
        ELSE NULL END,
      last_error_code = CASE WHEN p_error_code ~ '^[A-Za-z0-9_]{1,60}$' THEN p_error_code ELSE NULL END,
      updated_at = now()
  WHERE s.entry_id = p_entry_id AND s.status = 'sending'
  RETURNING true INTO v_done;

  RETURN COALESCE(v_done, false);
END;
$$;

REVOKE ALL ON FUNCTION public.reserve_presale_confirmation(bigint) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reserve_presale_confirmation(bigint) TO service_role;
REVOKE ALL ON FUNCTION public.complete_presale_confirmation(bigint, text, text, integer) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.complete_presale_confirmation(bigint, text, text, integer) TO service_role;