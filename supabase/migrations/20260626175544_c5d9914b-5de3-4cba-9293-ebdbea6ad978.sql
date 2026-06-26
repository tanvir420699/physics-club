
-- Event RSVPs
CREATE TABLE public.event_rsvps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(event_id, user_id)
);
GRANT SELECT, INSERT, DELETE ON public.event_rsvps TO authenticated;
GRANT SELECT ON public.event_rsvps TO anon;
GRANT ALL ON public.event_rsvps TO service_role;
ALTER TABLE public.event_rsvps ENABLE ROW LEVEL SECURITY;
CREATE POLICY "RSVPs public read counts" ON public.event_rsvps FOR SELECT TO public USING (true);
CREATE POLICY "User inserts own rsvp" ON public.event_rsvps FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "User deletes own rsvp" ON public.event_rsvps FOR DELETE TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Admin manages rsvps" ON public.event_rsvps FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- Notice reactions
CREATE TABLE public.notice_reactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_id uuid NOT NULL REFERENCES public.notices(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  emoji text NOT NULL DEFAULT '👍',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(notice_id, user_id)
);
GRANT SELECT, INSERT, DELETE ON public.notice_reactions TO authenticated;
GRANT SELECT ON public.notice_reactions TO anon;
GRANT ALL ON public.notice_reactions TO service_role;
ALTER TABLE public.notice_reactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Reactions public read" ON public.notice_reactions FOR SELECT TO public USING (true);
CREATE POLICY "User inserts own reaction" ON public.notice_reactions FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "User deletes own reaction" ON public.notice_reactions FOR DELETE TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Admin manages reactions" ON public.notice_reactions FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- Tighten profiles: hide other users' details from public; only show own + admin can see all
DROP POLICY IF EXISTS "Profiles public read" ON public.profiles;
CREATE POLICY "Own profile read" ON public.profiles FOR SELECT TO authenticated USING (id = auth.uid() OR public.has_role(auth.uid(),'admin'));

-- Add avatar_url + bio columns if missing
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS avatar_url text,
  ADD COLUMN IF NOT EXISTS bio text;
