import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

/* Registro único da simulação (JSON), para os toques no
   protótipo persistirem entre aberturas. No aplicativo real
   esta tabela some: cada área tem as suas tabelas, mapeadas em
   client/src/areas/modelo-dados.ts, e foto vira arquivo próprio
   com chave na linha. */
export const simState = sqliteTable("sim_state", {
  id: integer("id").primaryKey(),
  data: text("data").notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});
