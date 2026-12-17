-- E-SIMULA. Esquema inicial de PostgreSQL.
-- Executeu aquest fitxer en una base de dades nova, una sola vegada.
BEGIN;

CREATE TABLE public.rol (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nom TEXT NOT NULL UNIQUE
);

CREATE TABLE public.centre (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nom TEXT NOT NULL
);

CREATE TABLE public.usuari (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    google_id TEXT UNIQUE,
    nom TEXT,
    correu TEXT NOT NULL UNIQUE,
    foto_url TEXT
);

-- La clave primaria evita asignar el mismo rol dos veces al mismo usuario.
CREATE TABLE public.usuari_rol (
    usuari_id INT NOT NULL REFERENCES public.usuari(id) ON DELETE CASCADE,
    rol_id INT NOT NULL REFERENCES public.rol(id) ON DELETE RESTRICT,
    PRIMARY KEY (usuari_id, rol_id)
);

CREATE TABLE public.classe (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nom TEXT NOT NULL,
    codi_alumne TEXT NOT NULL UNIQUE,
    codi_professor TEXT NOT NULL UNIQUE,
    professor_id INT REFERENCES public.usuari(id) ON DELETE SET NULL,
    centre_id INT NOT NULL REFERENCES public.centre(id) ON DELETE RESTRICT,
    creada_per INT NOT NULL REFERENCES public.usuari(id) ON DELETE RESTRICT
);

CREATE TABLE public.partida (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nom TEXT NOT NULL,
    classe_id INT NOT NULL REFERENCES public.classe(id) ON DELETE RESTRICT,
    estat TEXT NOT NULL,
    data_creacio TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE public.equip (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nom TEXT NOT NULL,
    partida_id INT NOT NULL REFERENCES public.partida(id) ON DELETE RESTRICT
);

-- CLASSE i EQUIP han d'existir abans de crear aquestes claus foranes.
ALTER TABLE public.usuari
    ADD COLUMN classe_id INT REFERENCES public.classe(id) ON DELETE SET NULL,
    ADD COLUMN equip_id INT REFERENCES public.equip(id) ON DELETE SET NULL,
    ADD CONSTRAINT usuari_equip_requereix_classe
        CHECK (equip_id IS NULL OR classe_id IS NOT NULL);

CREATE INDEX usuari_rol_rol_idx ON public.usuari_rol(rol_id);
CREATE INDEX usuari_classe_idx ON public.usuari(classe_id);
CREATE INDEX usuari_equip_idx ON public.usuari(equip_id);
CREATE INDEX classe_centre_idx ON public.classe(centre_id);
CREATE INDEX classe_professor_idx ON public.classe(professor_id);
CREATE INDEX classe_creada_per_idx ON public.classe(creada_per);
CREATE INDEX partida_classe_idx ON public.partida(classe_id);
CREATE INDEX equip_partida_idx ON public.equip(partida_id);

-- Creeu l'equip i assigneu els membres dins la mateixa transacció.
-- En un trasllat es comproven l'equip anterior i el nou.
CREATE FUNCTION public.comprova_membres_equip() RETURNS TRIGGER
LANGUAGE plpgsql SET search_path = pg_catalog, public AS $$
DECLARE
    equip_anterior INT;
    equip_nou INT;
    equip_actual INT;
    total BIGINT;
BEGIN
    IF TG_TABLE_NAME = 'equip' THEN
        equip_nou := NEW.id;
    ELSE
        IF TG_OP <> 'INSERT' THEN
            equip_anterior := OLD.equip_id;
        END IF;
        IF TG_OP <> 'DELETE' THEN
            equip_nou := NEW.equip_id;
        END IF;
    END IF;

    FOR equip_actual IN
        SELECT id FROM public.equip
        WHERE id IN (equip_anterior, equip_nou)
        ORDER BY id
        FOR NO KEY UPDATE
    LOOP
        SELECT COUNT(*) INTO total
        FROM public.usuari
        WHERE equip_id = equip_actual;

        IF total NOT BETWEEN 2 AND 3 THEN
            RAISE EXCEPTION 'L''equip % té % membres i en necessita 2 o 3', equip_actual, total
                USING ERRCODE = '23514';
        END IF;
    END LOOP;

    RETURN NULL;
END;
$$;

-- La comprobación se ejecuta al terminar la transacción para permitir crear y asignar el equipo en el mismo paso.
CREATE CONSTRAINT TRIGGER equip_amb_membres
AFTER INSERT OR UPDATE OF id ON public.equip
DEFERRABLE INITIALLY DEFERRED FOR EACH ROW
EXECUTE FUNCTION public.comprova_membres_equip();

CREATE CONSTRAINT TRIGGER valida_membres
AFTER INSERT OR DELETE OR UPDATE OF equip_id ON public.usuari
DEFERRABLE INITIALLY DEFERRED FOR EACH ROW
EXECUTE FUNCTION public.comprova_membres_equip();

-- El backend valida els rols i la coincidència entre la classe de l'alumne
-- i la classe de la partida a la qual pertany el seu equip.
COMMIT;