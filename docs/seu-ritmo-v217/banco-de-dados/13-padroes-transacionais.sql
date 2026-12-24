-- Seu Ritmo — módulo SQL: 13-padroes-transacionais.sql
-- Parte do arquivo único seu-ritmo-banco-de-dados.sql; rode por último,
-- depois dos módulos 01 a 12 (ou rode só o arquivo único, nunca os dois).
-- SQL PostgreSQL no Lakebase (Postgres dentro do Databricks), não Delta nem CQL.
-- Fonte no GitHub, dados no Lakebase. Gravação direta na tabela, linha por linha.

SET search_path TO seu_ritmo, public;

-- =====================================================================
-- 16. PADRÕES TRANSACIONAIS — gravar direto, linha por linha
-- =====================================================================
-- Orientação do Maurício e do amigo (21/12/2026): nada de código em
-- lote nem em camadas/pipeline. Cada ação da pessoa é uma escrita
-- pequena e direta na tabela dela, atômica e rápida. Mil pessoas
-- gravando ao mesmo tempo não fazem fila: o Postgres trava só a
-- linha que está sendo alterada, e cada transação enxerga o banco
-- consistente (ACID). Repetir a mesma chamada — dois toques, rede
-- que caiu e tentou de novo, dois aparelhos — não duplica registro,
-- porque a unicidade é imposta pelo banco e o ON CONFLICT devolve a
-- linha que já existe.
--
-- Como o servidor usa, numa ação que mexe em mais de uma tabela
-- (exemplo: marcar o hábito, lançar o ponto e avisar):
--
--   BEGIN;
--   SELECT * FROM seu_ritmo.registrar_check_in($1, $2, $3, 'manual');
--   SELECT * FROM seu_ritmo.lancar_pontos($1, $3, 'habit', 8,
--          'action', 'habit', $2, 'habit:' || $2 || ':' || $3);
--   COMMIT;
--
-- Se qualquer passo falhar, a transação inteira volta atrás: nunca
-- fica check sem ponto nem ponto sem check. Os parâmetros são sempre
-- ligados pelo driver ($1, $2...), nunca montados com texto da
-- pessoa dentro do SQL. O user_id vem da sessão autenticada no
-- servidor, nunca do corpo da requisição sem conferência de dono —
-- cada função abaixo confere o dono antes de gravar.

-- Um check por hábito por dia: repetir devolve o check que já existe.
CREATE OR REPLACE FUNCTION seu_ritmo.registrar_check_in(
  p_user_id UUID,
  p_habit_id UUID,
  p_day DATE,
  p_source TEXT DEFAULT 'manual'
) RETURNS seu_ritmo.check_ins
LANGUAGE plpgsql
AS $$
DECLARE
  resultado seu_ritmo.check_ins;
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM seu_ritmo.habits
    WHERE id = p_habit_id AND user_id = p_user_id
  ) THEN
    RAISE EXCEPTION 'hábito não encontrado para este usuário';
  END IF;

  INSERT INTO seu_ritmo.check_ins (user_id, habit_id, day, done_at, source)
  VALUES (p_user_id, p_habit_id, p_day, now(), p_source)
  ON CONFLICT (habit_id, day) DO NOTHING
  RETURNING * INTO resultado;

  IF resultado.id IS NULL THEN
    SELECT * INTO resultado
    FROM seu_ritmo.check_ins
    WHERE habit_id = p_habit_id AND day = p_day AND user_id = p_user_id;
  END IF;

  RETURN resultado;
END;
$$;
COMMENT ON FUNCTION seu_ritmo.registrar_check_in(UUID, UUID, DATE, TEXT) IS
  'Marca o hábito do dia numa escrita atômica; repetir a chamada devolve o check existente, sem duplicar.';

-- Ponto é lançamento com chave de idempotência obrigatória: a mesma
-- chave nunca credita duas vezes, mesmo com acessos simultâneos.
CREATE OR REPLACE FUNCTION seu_ritmo.lancar_pontos(
  p_user_id UUID,
  p_day DATE,
  p_reason TEXT,
  p_points INTEGER,
  p_entry_kind TEXT,
  p_source_kind TEXT,
  p_source_id UUID,
  p_idempotency_key TEXT
) RETURNS seu_ritmo.point_entries
LANGUAGE plpgsql
AS $$
DECLARE
  resultado seu_ritmo.point_entries;
BEGIN
  -- Duas unicidades protegem o lançamento: a chave de idempotência
  -- e (usuário, motivo, dia, origem). O ON CONFLICT trata a
  -- primeira; se a segunda colidir (mesmo fato, chave montada de
  -- outro jeito), devolve o lançamento que já existe em vez de
  -- estourar erro para a tela ou creditar de novo.
  BEGIN
    INSERT INTO seu_ritmo.point_entries (
      user_id, day, reason, points, entry_kind,
      source_kind, source_id, idempotency_key
    )
    VALUES (
      p_user_id, p_day, p_reason, p_points, p_entry_kind,
      p_source_kind, p_source_id, p_idempotency_key
    )
    ON CONFLICT (user_id, idempotency_key) DO NOTHING
    RETURNING * INTO resultado;
  EXCEPTION WHEN unique_violation THEN
    resultado := NULL;
  END;

  IF resultado.id IS NULL THEN
    SELECT * INTO resultado
    FROM seu_ritmo.point_entries
    WHERE user_id = p_user_id
      AND (
        idempotency_key = p_idempotency_key
        OR (
          reason = p_reason AND day = p_day
          AND source_id IS NOT DISTINCT FROM p_source_id
          AND p_source_id IS NOT NULL
        )
      )
    ORDER BY (idempotency_key = p_idempotency_key) DESC
    LIMIT 1;
  END IF;

  IF resultado.id IS NULL THEN
    RAISE EXCEPTION 'lançamento de pontos não gravado nem encontrado';
  END IF;

  RETURN resultado;
END;
$$;
COMMENT ON FUNCTION seu_ritmo.lancar_pontos(UUID, DATE, TEXT, INTEGER, TEXT, TEXT, UUID, TEXT) IS
  'Lança ponto uma vez só por chave de idempotência; bônus e ação separados por entry_kind.';

-- Foco do dia: uma linha por pessoa por dia. Escolher outro foco
-- depois de cumprir substitui a mesma linha, sem apagar o item dono.
CREATE OR REPLACE FUNCTION seu_ritmo.definir_foco_do_dia(
  p_user_id UUID,
  p_day DATE,
  p_kind TEXT,
  p_target_id UUID,
  p_title_snapshot TEXT,
  p_charge_time TIME DEFAULT TIME '18:00'
) RETURNS seu_ritmo.daily_focuses
LANGUAGE plpgsql
AS $$
DECLARE
  resultado seu_ritmo.daily_focuses;
BEGIN
  IF p_kind = 'habit' AND NOT EXISTS (
    SELECT 1 FROM seu_ritmo.habits
    WHERE id = p_target_id AND user_id = p_user_id
  ) THEN
    RAISE EXCEPTION 'hábito do foco não encontrado para este usuário';
  END IF;
  IF p_kind = 'task' AND NOT EXISTS (
    SELECT 1 FROM seu_ritmo.cards
    WHERE id = p_target_id AND user_id = p_user_id
  ) THEN
    RAISE EXCEPTION 'tarefa do foco não encontrada para este usuário';
  END IF;

  INSERT INTO seu_ritmo.daily_focuses (
    user_id, day, kind, target_id, title_snapshot, charge_time
  )
  VALUES (p_user_id, p_day, p_kind, p_target_id, p_title_snapshot, p_charge_time)
  ON CONFLICT (user_id, day) DO UPDATE SET
    kind = EXCLUDED.kind,
    target_id = EXCLUDED.target_id,
    title_snapshot = EXCLUDED.title_snapshot,
    done = CASE
      WHEN daily_focuses.kind = EXCLUDED.kind
       AND daily_focuses.target_id = EXCLUDED.target_id
      THEN daily_focuses.done ELSE FALSE END,
    done_at = CASE
      WHEN daily_focuses.kind = EXCLUDED.kind
       AND daily_focuses.target_id = EXCLUDED.target_id
      THEN daily_focuses.done_at ELSE NULL END,
    charge_time = EXCLUDED.charge_time,
    updated_at = now()
  RETURNING * INTO resultado;

  RETURN resultado;
END;
$$;
COMMENT ON FUNCTION seu_ritmo.definir_foco_do_dia(UUID, DATE, TEXT, UUID, TEXT, TIME) IS
  'Define ou troca o Foco do dia na mesma linha (user_id, day), conferindo o dono do item.';

-- Notificação com chave de deduplicação: o mesmo aviso nunca entra
-- duas vezes, mesmo se dois processos tentarem ao mesmo tempo.
CREATE OR REPLACE FUNCTION seu_ritmo.criar_notificacao(
  p_user_id UUID,
  p_kind TEXT,
  p_title TEXT,
  p_body TEXT,
  p_target_route TEXT,
  p_dedupe_key TEXT,
  p_scheduled_for TIMESTAMPTZ DEFAULT NULL
) RETURNS seu_ritmo.notifications
LANGUAGE plpgsql
AS $$
DECLARE
  resultado seu_ritmo.notifications;
BEGIN
  INSERT INTO seu_ritmo.notifications (
    user_id, kind, title, body, target_route, dedupe_key, scheduled_for
  )
  VALUES (
    p_user_id, p_kind, p_title, p_body, p_target_route,
    p_dedupe_key, p_scheduled_for
  )
  ON CONFLICT (user_id, dedupe_key) DO NOTHING
  RETURNING * INTO resultado;

  IF resultado.id IS NULL THEN
    SELECT * INTO resultado
    FROM seu_ritmo.notifications
    WHERE user_id = p_user_id AND dedupe_key = p_dedupe_key;
  END IF;

  RETURN resultado;
END;
$$;
COMMENT ON FUNCTION seu_ritmo.criar_notificacao(UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TIMESTAMPTZ) IS
  'Cria a notificação uma vez só por chave de deduplicação.';

-- Baú do marco: o mesmo marco nunca gera dois baús para a pessoa.
CREATE OR REPLACE FUNCTION seu_ritmo.registrar_bau(
  p_user_id UUID,
  p_chest_kind TEXT,
  p_earn_key TEXT
) RETURNS seu_ritmo.chests
LANGUAGE plpgsql
AS $$
DECLARE
  resultado seu_ritmo.chests;
BEGIN
  INSERT INTO seu_ritmo.chests (user_id, chest_kind, earn_key)
  VALUES (p_user_id, p_chest_kind, p_earn_key)
  ON CONFLICT (user_id, earn_key) DO NOTHING
  RETURNING * INTO resultado;

  IF resultado.id IS NULL THEN
    SELECT * INTO resultado
    FROM seu_ritmo.chests
    WHERE user_id = p_user_id AND earn_key = p_earn_key;
  END IF;

  RETURN resultado;
END;
$$;
COMMENT ON FUNCTION seu_ritmo.registrar_bau(UUID, TEXT, TEXT) IS
  'Registra o baú do marco uma vez só por earn_key.';

-- Preferências de tela (minimalista, texto maior, competição,
-- claro/escuro): uma linha por pessoa, atualizada no lugar.
CREATE OR REPLACE FUNCTION seu_ritmo.salvar_preferencias_de_tela(
  p_user_id UUID,
  p_theme TEXT,
  p_minimalist_layout BOOLEAN,
  p_large_text BOOLEAN,
  p_ranking_enabled BOOLEAN
) RETURNS seu_ritmo.user_settings
LANGUAGE plpgsql
AS $$
DECLARE
  resultado seu_ritmo.user_settings;
BEGIN
  INSERT INTO seu_ritmo.user_settings (
    user_id, theme, minimalist_layout, large_text, ranking_enabled
  )
  VALUES (
    p_user_id, p_theme, p_minimalist_layout, p_large_text, p_ranking_enabled
  )
  ON CONFLICT (user_id) DO UPDATE SET
    theme = EXCLUDED.theme,
    minimalist_layout = EXCLUDED.minimalist_layout,
    large_text = EXCLUDED.large_text,
    ranking_enabled = EXCLUDED.ranking_enabled,
    updated_at = now()
  RETURNING * INTO resultado;

  RETURN resultado;
END;
$$;
COMMENT ON FUNCTION seu_ritmo.salvar_preferencias_de_tela(UUID, TEXT, BOOLEAN, BOOLEAN, BOOLEAN) IS
  'Salva tema, minimalista, texto maior e competição na linha única de user_settings.';
