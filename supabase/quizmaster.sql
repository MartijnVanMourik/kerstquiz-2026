-- Maak eerst je gebruiker aan: Authentication > Users > Add user.
-- Zet daarna hieronder hetzelfde e-mailadres neer en klik op Run.
insert into public.quizmasters (user_id)
select id from auth.users where email = 'jouw@mailadres.nl'
on conflict do nothing;

-- Controle: hier hoort precies één regel te verschijnen.
select u.email from public.quizmasters q join auth.users u on u.id = q.user_id;
