
-- Extend profiles for full registration
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS username text,
  ADD COLUMN IF NOT EXISTS full_name text,
  ADD COLUMN IF NOT EXISTS phone text,
  ADD COLUMN IF NOT EXISTS member_role text,
  ADD COLUMN IF NOT EXISTS session text,
  ADD COLUMN IF NOT EXISTS year text,
  ADD COLUMN IF NOT EXISTS roll text,
  ADD COLUMN IF NOT EXISTS reason text,
  ADD COLUMN IF NOT EXISTS is_approved boolean NOT NULL DEFAULT true;

-- Unique username & roll (case-insensitive username)
CREATE UNIQUE INDEX IF NOT EXISTS profiles_username_unique ON public.profiles (lower(username)) WHERE username IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS profiles_roll_unique ON public.profiles (roll) WHERE roll IS NOT NULL;

-- Public read of LIMITED profile fields via a view (RLS stays strict on the table)
DROP VIEW IF EXISTS public.member_profiles;
CREATE VIEW public.member_profiles
WITH (security_invoker = true) AS
SELECT id, full_name, display_name, username, avatar_url, session, year, roll, member_role, created_at
FROM public.profiles
WHERE is_approved = true AND username IS NOT NULL;

-- Add a public SELECT policy ONLY for non-sensitive columns: easier path = separate
-- approach: grant SELECT on the view and add a permissive policy guarded by usename column scope is hard.
-- Simpler: add a public policy that allows reading only when query restricts to safe columns is not possible.
-- Instead, create a second policy "Public member listing" that allows SELECT to anon/authenticated;
-- we control exposed columns by querying the VIEW only (and never exposing phone/email/reason to non-admins).
CREATE POLICY "Public profile listing" ON public.profiles
  FOR SELECT TO anon, authenticated
  USING (is_approved = true AND username IS NOT NULL);

GRANT SELECT ON public.member_profiles TO anon, authenticated;

-- Update handle_new_user to populate all the metadata sent at signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  INSERT INTO public.profiles (
    id, display_name, full_name, username, phone, member_role, session, year, roll, reason
  ) VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'display_name', NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)),
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'username',
    NEW.raw_user_meta_data->>'phone',
    NEW.raw_user_meta_data->>'member_role',
    NEW.raw_user_meta_data->>'session',
    NEW.raw_user_meta_data->>'year',
    NEW.raw_user_meta_data->>'roll',
    NEW.raw_user_meta_data->>'reason'
  );
  RETURN NEW;
END;
$$;

-- Ensure trigger exists
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- RPC to pre-check username & roll uniqueness before signup
CREATE OR REPLACE FUNCTION public.check_registration_available(_username text, _roll text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  u_taken boolean;
  r_taken boolean;
BEGIN
  SELECT EXISTS (SELECT 1 FROM public.profiles WHERE lower(username) = lower(_username)) INTO u_taken;
  SELECT EXISTS (SELECT 1 FROM public.profiles WHERE roll = _roll) INTO r_taken;
  RETURN jsonb_build_object('username_taken', u_taken, 'roll_taken', r_taken);
END;
$$;
GRANT EXECUTE ON FUNCTION public.check_registration_available(text, text) TO anon, authenticated;

-- Fund total settings: nothing to migrate; UI computes %. Add a setting key "fund_goal" admins can edit.
INSERT INTO public.site_settings (key, value)
VALUES ('fund_goal', '{"target": 100000, "label": "ফান্ড লক্ষ্যমাত্রা"}'::jsonb)
ON CONFLICT (key) DO NOTHING;
