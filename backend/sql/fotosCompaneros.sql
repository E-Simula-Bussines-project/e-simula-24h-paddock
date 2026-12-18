-- En DataGrip, sustituye el correo por el de tu cuenta de alumno y ejecuta la consulta.
-- Solo se rellenan las fotos vacías de los demás miembros de tu equipo.
WITH companeros AS (
    SELECT miembro.id, row_number() OVER (ORDER BY miembro.nom, miembro.id) AS numero
    FROM public.usuari AS alumno
    JOIN public.usuari AS miembro ON miembro.equip_id = alumno.equip_id
        AND miembro.classe_id = alumno.classe_id AND miembro.id <> alumno.id
    WHERE alumno.correu = 'tu-correo@ejemplo.com'
)
UPDATE public.usuari AS usuario
SET foto_url = 'assets/usuario-' || lpad(companeros.numero::text, 2, '0') || '.webp'
FROM companeros
WHERE usuario.id = companeros.id AND coalesce(trim(usuario.foto_url), '') = ''
RETURNING usuario.nom, usuario.foto_url;
