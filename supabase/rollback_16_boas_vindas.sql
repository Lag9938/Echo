-- Reversão da migração 16 (canal de boas-vindas configurável)

drop function if exists public.set_space_welcome_channel(uuid, uuid);

create or replace function public.join_space_with_invite(p_code text)
returns json
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_code text := lower(btrim(coalesce(p_code, '')));
  v_invite public.space_invites%rowtype;
  v_space_name text;
  v_default_role uuid;
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;

  select * into v_invite from public.space_invites where code = v_code for update;
  if not found or v_invite.revoked_at is not null then
    raise exception 'invite_not_found' using errcode = 'P0002';
  end if;
  if v_invite.expires_at is not null and v_invite.expires_at <= now() then
    raise exception 'invite_expired' using errcode = 'P0001';
  end if;

  select name into v_space_name from public.spaces where id = v_invite.space_id;
  if not found then
    raise exception 'invite_not_found' using errcode = 'P0002';
  end if;

  if exists (select 1 from public.space_members where space_id = v_invite.space_id and user_id = v_uid) then
    return json_build_object('space_id', v_invite.space_id, 'name', v_space_name, 'already_member', true);
  end if;

  if v_invite.max_uses is not null and v_invite.uses >= v_invite.max_uses then
    raise exception 'invite_exhausted' using errcode = 'P0001';
  end if;

  insert into public.space_members (space_id, user_id, role)
  values (v_invite.space_id, v_uid, 'member');

  update public.space_invites set uses = uses + 1 where code = v_invite.code;

  select id into v_default_role
  from public.space_roles
  where space_id = v_invite.space_id and is_default
  order by position, created_at
  limit 1;

  if v_default_role is not null then
    insert into public.space_member_roles (space_id, user_id, role_id)
    values (v_invite.space_id, v_uid, v_default_role)
    on conflict do nothing;
  end if;

  return json_build_object('space_id', v_invite.space_id, 'name', v_space_name, 'already_member', false);
end;
$$;

revoke all on function public.join_space_with_invite(text) from public, anon, authenticated;
grant execute on function public.join_space_with_invite(text) to authenticated;
