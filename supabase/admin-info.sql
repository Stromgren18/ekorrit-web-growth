-- Ger info@ekorrit.se adminbehörighet på Ekorrits webbplats.
-- Kör hela filen en gång i Supabase → SQL Editor.
-- Kontot måste redan finnas under Authentication → Users.

do $$
declare
  admin_user_id uuid;
begin
  select id
  into admin_user_id
  from auth.users
  where lower(email) = lower('info@ekorrit.se')
  limit 1;

  if admin_user_id is null then
    raise exception 'Kontot info@ekorrit.se finns inte under Authentication → Users.';
  end if;

  insert into public.user_roles (user_id, role)
  values (admin_user_id, 'admin')
  on conflict (user_id, role) do nothing;
end $$;

-- Bekräftelse: resultatet ska innehålla info@ekorrit.se och admin.
select u.email, r.role
from public.user_roles as r
join auth.users as u on u.id = r.user_id
where lower(u.email) = lower('info@ekorrit.se');
