-- Migração 16: canal de boas-vindas configurável por servidor (opcional).
--
-- Problema: spaces.welcome_channel_id já existe e pode ser salvo, mas:
--   1. join_space_with_invite não publicava nenhuma mensagem quando alguém entrava.
--   2. Apenas quem tinha manageSpace conseguia atualizar spaces.welcome_channel_id, impedindo
--      quem tem manageChannels de marcar um canal como canal de boas-vindas ao criá-lo/editá-lo.
--
-- Solução:
--   * RPC set_space_welcome_channel(space_id, channel_id): permite a quem tem manageChannels ou
--     manageSpace definir (ou limpar com NULL) o canal de boas-vindas do espaço.
--   * join_space_with_invite: quando spaces.welcome_channel_id está definido (nunca automático),
--     publica uma mensagem de sistema (message_type = 'welcome') no canal escolhido.
--
-- 100% aditiva e opcional: servidores sem welcome_channel_id não recebem mensagens automáticas.
-- Reversão: rollback_16_boas_vindas.sql

-- ---------------------------------------------------------------------------
-- 1. Definir ou remover o canal de boas-vindas de um espaço
-- ---------------------------------------------------------------------------
create or replace function public.set_space_welcome_channel(
  p_space_id uuid,
  p_channel_id uuid default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;

  if not (
    public.has_space_permission(p_space_id, 'manageChannels')
    or public.has_space_permission(p_space_id, 'manageSpace')
  ) then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  if p_channel_id is not null then
    if not exists (
      select 1 from public.channels c
      where c.id = p_channel_id
        and c.space_id = p_space_id
        and c.type = 'text'
    ) then
      raise exception 'invalid_welcome_channel' using errcode = '22023';
    end if;
  end if;

  update public.spaces
  set welcome_channel_id = p_channel_id
  where id = p_space_id;

  return p_channel_id;
end;
$$;

revoke all on function public.set_space_welcome_channel(uuid, uuid) from public, anon, authenticated;
grant execute on function public.set_space_welcome_channel(uuid, uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- 2. join_space_with_invite: publica mensagem de boas-vindas se configurado
-- ---------------------------------------------------------------------------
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
  v_welcome_channel_id uuid;
  v_default_role uuid;
  v_display_name text;
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;

  -- Trava a linha do convite para respeitar max_uses mesmo com entradas simultâneas
  select * into v_invite from public.space_invites where code = v_code for update;
  if not found or v_invite.revoked_at is not null then
    raise exception 'invite_not_found' using errcode = 'P0002';
  end if;
  if v_invite.expires_at is not null and v_invite.expires_at <= now() then
    raise exception 'invite_expired' using errcode = 'P0001';
  end if;

  select name, welcome_channel_id
  into v_space_name, v_welcome_channel_id
  from public.spaces
  where id = v_invite.space_id;
  if not found then
    raise exception 'invite_not_found' using errcode = 'P0002';
  end if;

  -- Já é membro: só devolve o espaço (não consome uso do convite nem envia boas-vindas)
  if exists (select 1 from public.space_members where space_id = v_invite.space_id and user_id = v_uid) then
    return json_build_object('space_id', v_invite.space_id, 'name', v_space_name, 'already_member', true);
  end if;

  if v_invite.max_uses is not null and v_invite.uses >= v_invite.max_uses then
    raise exception 'invite_exhausted' using errcode = 'P0001';
  end if;

  insert into public.space_members (space_id, user_id, role)
  values (v_invite.space_id, v_uid, 'member');

  update public.space_invites set uses = uses + 1 where code = v_invite.code;

  -- Cargo padrão do espaço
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

  -- Mensagem de boas-vindas: só quando o servidor configurou um canal de texto para isso
  if v_welcome_channel_id is not null then
    begin
      if exists (
        select 1 from public.channels c
        where c.id = v_welcome_channel_id
          and c.space_id = v_invite.space_id
          and c.type = 'text'
      ) then
        select nullif(btrim(p.display_name), '')
        into v_display_name
        from public.profiles p
        where p.id = v_uid;

        insert into public.messages (channel_id, author_id, body, message_type)
        values (
          v_welcome_channel_id,
          v_uid,
          coalesce(v_display_name, 'Novo membro') || ' entrou no espaço!',
          'welcome'
        );
      end if;
    exception when others then
      -- Boas-vindas nunca podem impedir alguém de entrar no espaço
      raise warning 'welcome message failed: %', sqlerrm;
    end;
  end if;

  return json_build_object('space_id', v_invite.space_id, 'name', v_space_name, 'already_member', false);
end;
$$;

revoke all on function public.join_space_with_invite(text) from public, anon, authenticated;
grant execute on function public.join_space_with_invite(text) to authenticated;
