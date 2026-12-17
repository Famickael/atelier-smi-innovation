-- Base partagée d'EI Studio (Supabase). Aucune adresse n'est inscrite ici :
-- la première adresse autorisée est ajoutée à la main dans la table members.
-- Forfait gratuit : les courriels de confirmation ne partent que vers les membres de l'organisation
-- Supabase ; « Confirm email » est donc à désactiver, la liste members restant le seul filtre.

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

-- Notifications système (Web Push). Chaque membre ne gère que ses abonnements.
create table public.push_subs (
  endpoint text primary key check (endpoint ~ '^https://([a-z0-9-]+\.)*(googleapis\.com|mozilla\.com|push\.apple\.com|windows\.com)/'),
  p256dh text not null,
  auth text not null,
  email text not null default lower(auth.jwt() ->> 'email'),
  created_at timestamptz not null default now()
);
alter table public.push_subs enable row level security;
create policy push_select on public.push_subs for select to authenticated using ((select public.is_member()) and email = lower(auth.jwt() ->> 'email'));
create policy push_insert on public.push_subs for insert to authenticated with check ((select public.is_member()) and email = lower(auth.jwt() ->> 'email'));
create policy push_update on public.push_subs for update to authenticated using ((select public.is_member()) and email = lower(auth.jwt() ->> 'email')) with check ((select public.is_member()) and email = lower(auth.jwt() ->> 'email'));
create policy push_delete on public.push_subs for delete to authenticated using ((select public.is_member()) and email = lower(auth.jwt() ->> 'email'));
grant select, insert, update, delete on public.push_subs to authenticated;

-- Clés de signature : hors du schéma exposé. La paire est générée hors dépôt et insérée à la main
-- dans private.push_keys ; seule la clé publique figure dans src/config.ts.
create schema if not exists private;
create table private.push_keys (id boolean primary key default true check (id), public_key text not null, private_key text not null);
revoke all on schema private from public, anon, authenticated;
revoke all on private.push_keys from public, anon, authenticated;
create function public.push_keys() returns table (public_key text, private_key text) language sql stable security definer set search_path = '' as
$$ select k.public_key, k.private_key from private.push_keys k $$;
revoke execute on function public.push_keys() from public, anon, authenticated;
grant execute on function public.push_keys() to service_role;

-- Portefeuille ouvert à tous en lecture (17/12/2026) : sans connexion, seules les fiches innovation
-- (lignes pj:) sont lisibles. Éléments du système, réponses, processus et en-tête restent réservés
-- aux membres, comme toute écriture. À appliquer avant de publier la version à accès ouvert.
create policy items_public_projects on public.items for select to anon using (id like 'pj:%');
grant select on public.items to anon;
