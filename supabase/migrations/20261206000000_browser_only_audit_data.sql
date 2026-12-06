begin;

delete from public.institutional_dossiers;
delete from public.pilot_simulations;

revoke all on table public.institutional_dossiers from anon, authenticated, service_role;
revoke all on table public.pilot_simulations from anon, authenticated, service_role;

comment on table public.institutional_dossiers is
  'Deprecated storage. Dossier data is stored in browser local storage; rows were purged on 2026-12-06.';

comment on table public.pilot_simulations is
  'Deprecated storage. Pilot scenarios are stored in browser local storage; rows were purged on 2026-12-06.';

commit;
