-- Base partagée d'EI Studio (Supabase). Aucune adresse n'est inscrite ici :
-- la première adresse autorisée est ajoutée à la main dans la table members.
-- Réglage requis côté Supabase : Authentication > « Confirm email » activé.

create table public.members (
  email text primary key check (email = lower(email)),
  added_at timestamptz not null default now(),
  invited_by text default (auth.jwt() ->> 'email')
);
create table public.items (
  id text primary key check (id = 'meta' or id like 'el:%' or id like 'ans:%' or id like 'st:%' or id like 'pj:%'),
  data jsonb not null,
  client text,
  updated_at timestamptz not null default now()
);
alter table public.members enable row level security;
alter table public.items enable row level security;

create function public.is_member() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (
     select 1 from auth.users u join public.members m on m.email = lower(u.email)
     where u.id = auth.uid() and u.email_confirmed_at is not null) $$;
revoke execute on function public.is_member() from public, anon;
grant execute on function public.is_member() to authenticated;

create policy items_select on public.items for select to authenticated using ((select public.is_member()));
create policy items_insert on public.items for insert to authenticated with check ((select public.is_member()));
create policy items_update on public.items for update to authenticated using ((select public.is_member())) with check ((select public.is_member()));
create policy items_delete on public.items for delete to authenticated using ((select public.is_member()));
create policy members_select on public.members for select to authenticated using ((select public.is_member()));
create policy members_insert on public.members for insert to authenticated with check ((select public.is_member()));

-- Seules les adresses autorisées peuvent créer un compte.
create function public.check_member_signup() returns trigger language plpgsql security definer set search_path = '' as
$$ begin
  if not exists (select 1 from public.members m where m.email = lower(new.email)) then
    raise exception 'signup not allowed for this address';
  end if;
  return new;
end $$;
revoke execute on function public.check_member_signup() from public, anon, authenticated;
create trigger members_only before insert on auth.users for each row execute function public.check_member_signup();

grant select, insert, update, delete on public.items to authenticated;
grant select, insert on public.members to authenticated;

-- Temps réel : modifications de la table et canal privé (présence) réservés aux membres.
alter publication supabase_realtime add table public.items;
create policy rt_members_read on realtime.messages for select to authenticated using ((select public.is_member()));
create policy rt_members_write on realtime.messages for insert to authenticated with check ((select public.is_member()));

-- Retirer un accès (à exécuter à la main) :
--   delete from public.members where email = '...'; puis supprimer l'utilisateur dans Authentication.
