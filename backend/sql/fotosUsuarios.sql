-- Completa solo las cuentas sin foto. Los 18 retratos están en assets.
UPDATE public.usuari
SET foto_url = 'assets/usuario-' || lpad((((id - 1) % 18) + 1)::text, 2, '0') || '.webp'
WHERE coalesce(trim(foto_url), '') = ''
RETURNING id, foto_url;
