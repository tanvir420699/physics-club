
CREATE OR REPLACE FUNCTION public.ensure_profile(_display_name text DEFAULT NULL)
RETURNS public.profiles
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  uid uuid := auth.uid();
  rec public.profiles;
BEGIN
  IF uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;
  SELECT * INTO rec FROM public.profiles WHERE id = uid;
  IF NOT FOUND THEN
    INSERT INTO public.profiles (id, display_name)
    VALUES (uid, COALESCE(NULLIF(trim(_display_name), ''), 'নতুন সদস্য'))
    RETURNING * INTO rec;
  END IF;
  RETURN rec;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.ensure_profile(text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.ensure_profile(text) TO authenticated;
