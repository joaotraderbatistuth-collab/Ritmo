/* Prévia interativa de área bloqueada no Simples → demonstrações práticas de cada área (Painel, Ranking, Marketplace, Afiliados, Desafios, Vida, Jogos, Quadros, Foco rápido, Assistente, Conquistas, Etiquetas, Painéis, opções do +, Constância, Retrospectiva, Evolução e Selos): ato simulado no próprio lugar, com exemplos criados para a prévia, nada grava. Submódulo extraído de previa-bloqueada.tsx em 20/12/2026, conteúdo idêntico; o mapa de prévias e a janela continuam em previa-bloqueada.tsx. No aplicativo real, é a tela de demonstração/venda de cada módulo. */
import { AFILIADOS_REGRA } from "./eu-resumos";
import { COMMISSION_DIRECT_PERCENT, PLAN_PRICE_CENTS } from "../../lib/commission-plan";
import { Award, Check, Copy, Crosshair, Flame, Heart, LayoutGrid, Medal, Play, Plus, Send, Sparkles, Sprout, Store, Tag, Target } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

export function PrintDaArea({
  titulo,
  children,
}: {
  titulo: string;
  children: ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-[24px] border border-[var(--border)] bg-[var(--bg)]">
      <div className="flex items-center gap-1.5 border-b border-[var(--border)]/60 px-3.5 py-2">
        <span className="h-2 w-2 rounded-full bg-[var(--danger-fill)]" aria-hidden />
        <span className="h-2 w-2 rounded-full bg-[var(--gold-fill)]" aria-hidden />
        <span className="h-2 w-2 rounded-full bg-[var(--green-fill)]" aria-hidden />
        <span className="ml-1.5 min-w-0 truncate text-xs font-extrabold text-[var(--dim)]">
          {titulo}
        </span>
        <span className="ml-auto shrink-0 rounded-full bg-[var(--gold-soft)] px-2 py-0.5 text-2xs font-extrabold text-[var(--gold)]">
          exemplo simulado
        </span>
      </div>
      <div className="space-y-2.5 px-3.5 py-3.5">{children}</div>
    </div>
  );
}

export function Barra({ pct, color }: { pct: number; color: string }) {
  return (
    <span
      className="block h-2 overflow-hidden rounded-full bg-[var(--surface-2)]"
      aria-hidden
    >
      <span
        className="block h-full rounded-full transition-all duration-500"
        style={{ width: `${Math.min(100, Math.max(0, pct))}%`, background: color }}
      />
    </span>
  );
}

export function Feito({ texto }: { texto: string }) {
  return (
    <p className="anim-pop flex items-center gap-1.5 rounded-2xl bg-[var(--accent-soft)] px-3 py-2 text-sm font-bold text-[var(--green)]">
      <Sparkles size={16} aria-hidden className="shrink-0" /> {texto}
    </p>
  );
}

export function LinhaCheck({
  nome,
  detalhe,
  feito,
  onToggle,
  color = "var(--green)",
}: {
  nome: string;
  detalhe?: string;
  feito: boolean;
  onToggle: () => void;
  color?: string;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={feito}
      aria-label={`${nome}${feito ? ", feito. Toque para desmarcar na prévia" : ". Toque para marcar na prévia"}`}
      className="flex w-full items-center gap-2.5 rounded-2xl bg-[var(--surface)] px-3 py-2.5 text-left ring-1 ring-[var(--border)]/60"
    >
      <span
        aria-hidden
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition-colors"
        style={{
          borderColor: color,
          background: feito ? color : "transparent",
          color: "var(--on-accent)",
        }}
      >
        {feito && <Check size={16} strokeWidth={3.2} />}
      </span>
      <span className="min-w-0 flex-1">
        <span
          className={`block truncate text-base font-bold leading-tight ${feito ? "text-[var(--dim)] line-through" : ""}`}
        >
          {nome}
        </span>
        {detalhe && (
          <span className="block truncate text-sm leading-tight text-[var(--dim)]">
            {detalhe}
          </span>
        )}
      </span>
    </button>
  );
}

/* ---------- demonstrações práticas, uma por área ---------- */

export function DemoPainel() {
  const [feitos, setFeitos] = useState([true, false, false]);
  const habitos = [
    { nome: "Caminhar 20 minutos", detalhe: "seg a sex · 3 de 5 na semana" },
    { nome: "Ler 10 páginas", detalhe: "todo dia · 4 de 7 na semana" },
    { nome: "Sem açúcar no café", detalhe: "todo dia · 5 de 7 na semana" },
  ];
  const pct = Math.round(
    ((12 + feitos.filter(Boolean).length) / 19) * 100,
  );
  return (
    <PrintDaArea titulo="Painel interativo · Cumprimento de hábitos">
      <div className="flex items-end justify-between gap-2">
        <div>
          <p className="text-4xl font-extrabold leading-none text-[var(--green)]">
            {pct}%
          </p>
          <p className="mt-1 text-sm text-[var(--dim)]">
            da semana combinada já feita
          </p>
        </div>
        <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-extrabold text-[var(--green)]">
          painel fixado no início
        </span>
      </div>
      <Barra pct={pct} color="var(--green-fill)" />
      {habitos.map((h, i) => (
        <LinhaCheck
          key={h.nome}
          nome={h.nome}
          detalhe={h.detalhe}
          feito={feitos[i] ?? false}
          onToggle={() =>
            setFeitos((prev) => prev.map((f, j) => (j === i ? !f : f)))
          }
        />
      ))}
      {feitos.every(Boolean) && (
        <Feito texto="Dia fechado direto no painel, sem abrir outra tela." />
      )}
      <p className="text-sm text-[var(--dim)]">
        Embaixo ficam os outros painéis minimizados: tarefas, metas,
        finanças, atividades — tocar abre o detalhe de cada um.
      </p>
    </PrintDaArea>
  );
}

export function DemoRanking() {
  const [incentivou, setIncentivou] = useState(false);
  const [periodo, setPeriodo] = useState<"semana" | "mes">("semana");
  const pessoas =
    periodo === "semana"
      ? [
          { nome: "Marina", pts: 1240, cor: "#ff7ab6" },
          { nome: "Você", pts: incentivou ? 1185 : 1170, cor: "#2fe08c", voce: true },
          { nome: "Carlos", pts: 1095, cor: "#7fb8e8" },
          { nome: "Júlia", pts: 980, cor: "#b388ff" },
        ]
      : [
          { nome: "Carlos", pts: 4820, cor: "#7fb8e8" },
          { nome: "Marina", pts: 4610, cor: "#ff7ab6" },
          { nome: "Você", pts: incentivou ? 4405 : 4390, cor: "#2fe08c", voce: true },
          { nome: "Júlia", pts: 3975, cor: "#b388ff" },
        ];
  return (
    <PrintDaArea titulo="Ranking · Liga Ouro">
      <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="Período do ranking na prévia">
        {(["semana", "mes"] as const).map((p) => (
          <button
            key={p}
            type="button"
            aria-pressed={periodo === p}
            onClick={() => setPeriodo(p)}
            className={`rounded-full px-3 py-2 text-sm font-extrabold ${periodo === p ? "bg-[var(--gold-fill)] text-[#2b1f02]" : "bg-[var(--surface-2)] text-[var(--dim)]"}`}
          >
            {p === "semana" ? "Esta semana" : "Este mês"}
          </button>
        ))}
      </div>
      {pessoas.map((pessoa, i) => (
        <div
          key={pessoa.nome}
          className={`flex items-center gap-2.5 rounded-2xl px-3 py-2.5 ring-1 ${pessoa.voce ? "bg-[var(--accent-soft)] ring-[var(--green)]/50" : "bg-[var(--surface)] ring-[var(--border)]/60"}`}
        >
          <span className="w-6 shrink-0 text-center text-base font-extrabold text-[var(--gold)]">
            {i + 1}º
          </span>
          <span
            aria-hidden
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-extrabold text-[#10231a]"
            style={{ background: pessoa.cor }}
          >
            {pessoa.nome.slice(0, 1)}
          </span>
          <span className="min-w-0 flex-1 truncate text-base font-bold">
            {pessoa.nome}
          </span>
          <span className="shrink-0 text-sm font-extrabold tabular-nums text-[var(--dim)]">
            {pessoa.pts.toLocaleString("pt-BR")} pts
          </span>
        </div>
      ))}
      <button
        type="button"
        onClick={() => setIncentivou(true)}
        disabled={incentivou}
        aria-label="Incentivar a Marina na prévia do Ranking"
        className="flex w-full items-center justify-center gap-1.5 rounded-full bg-[var(--pink-soft)] px-4 py-3 text-base font-extrabold text-[var(--pink)] disabled:opacity-70"
      >
        <Heart size={16} aria-hidden />
        {incentivou ? "Incentivo enviado · +15 pts para você" : "Incentivar a Marina"}
      </button>
      {incentivou && <Feito texto="Incentivar também pontua: competição sem derrubar ninguém." />}
    </PrintDaArea>
  );
}

export function DemoMarketplace() {
  const [anuncios, setAnuncios] = useState([
    { titulo: "Aula de violão para iniciantes", preco: "R$ 60/h", quem: "Rafael · música", cor: "var(--purple-soft)", texto: "var(--purple)" },
    { titulo: "Tênis de corrida, pouco usado", preco: "R$ 180", quem: "Ana · produtos", cor: "var(--cyan-soft)", texto: "var(--cyan)" },
  ]);
  const [titulo, setTitulo] = useState("");
  const [preco, setPreco] = useState("");
  const publicar = () => {
    if (!titulo.trim()) return;
    setAnuncios((prev) => [
      {
        titulo: titulo.trim(),
        preco: preco.trim() ? `R$ ${preco.trim()}` : "a combinar",
        quem: "Você · novo anúncio",
        cor: "var(--gold-soft)",
        texto: "var(--gold)",
      },
      ...prev,
    ]);
    setTitulo("");
    setPreco("");
  };
  return (
    <PrintDaArea titulo="Praça · Marketplace">
      {anuncios.map((a) => (
        <div
          key={a.titulo}
          className="flex items-center gap-3 rounded-2xl bg-[var(--surface)] px-3 py-3 ring-1 ring-[var(--border)]/60"
        >
          <span
            aria-hidden
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl"
            style={{ background: a.cor, color: a.texto }}
          >
            <Store size={20} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-base font-bold leading-tight">{a.titulo}</span>
            <span className="block truncate text-sm text-[var(--dim)]">{a.quem}</span>
          </span>
          <span className="shrink-0 text-base font-extrabold text-[var(--gold)]">{a.preco}</span>
        </div>
      ))}
      <div className="rounded-2xl bg-[var(--surface)] px-3 py-3 ring-1 ring-[var(--gold)]/40">
        <p className="text-sm font-extrabold text-[var(--gold)]">Anunciar o seu, aqui na prévia</p>
        <label className="mt-2 block text-sm font-bold" htmlFor="previa-market-titulo">
          O que você oferece?
        </label>
        <input
          id="previa-market-titulo"
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          placeholder="Ex.: revisão de textos, bolo de cenoura…"
          className="mt-1 w-full rounded-xl bg-[var(--surface-2)] px-3 py-2.5 text-base outline-none placeholder:text-[var(--dim)]"
        />
        <label className="mt-2 block text-sm font-bold" htmlFor="previa-market-preco">
          Preço (R$)
        </label>
        <input
          id="previa-market-preco"
          value={preco}
          onChange={(e) => setPreco(e.target.value.replace(/[^\d.,]/g, ""))}
          inputMode="decimal"
          placeholder="50"
          className="mt-1 w-full rounded-xl bg-[var(--surface-2)] px-3 py-2.5 text-base outline-none placeholder:text-[var(--dim)]"
        />
        <button
          type="button"
          onClick={publicar}
          disabled={!titulo.trim()}
          className="btn-primary mt-3 flex w-full items-center justify-center gap-1.5 rounded-full px-4 py-3 text-base font-extrabold disabled:opacity-50"
        >
          <Plus size={16} strokeWidth={3} aria-hidden /> Publicar anúncio
        </button>
      </div>
      {anuncios[0]?.quem.startsWith("Você") && (
        <Feito texto="Anúncio no ar para a turma ver, com conversa direta com quem interessar." />
      )}
    </PrintDaArea>
  );
}

export function DemoAfiliados() {
  const [indicadas, setIndicadas] = useState(3);
  const [copiado, setCopiado] = useState(false);
  /* regra real do programa: comissão do 1º nível sobre o plano mensal */
  const ganho = Math.round(indicadas * (PLAN_PRICE_CENTS * COMMISSION_DIRECT_PERCENT) / 100) / 100;
  return (
    <PrintDaArea titulo="Programa de afiliados">
      <div className="rounded-2xl bg-[var(--surface)] px-3 py-3 ring-1 ring-[var(--border)]/60">
        <p className="text-sm text-[var(--dim)]">Seu código de indicação</p>
        <div className="mt-1 flex items-center gap-2">
          <span className="min-w-0 flex-1 truncate text-xl font-extrabold tracking-wide text-[var(--gold)]">
            RITMO-VOCE
          </span>
          <button
            type="button"
            onClick={() => setCopiado(true)}
            aria-label="Copiar código de indicação na prévia"
            className="flex shrink-0 items-center gap-1 rounded-full bg-[var(--gold-soft)] px-3 py-2 text-sm font-extrabold text-[var(--gold)]"
          >
            <Copy size={14} aria-hidden /> {copiado ? "Copiado" : "Copiar"}
          </button>
        </div>
      </div>
      <div className="rounded-2xl bg-[var(--surface)] px-3 py-3 ring-1 ring-[var(--border)]/60">
        <p className="text-base font-bold">
          Se <span className="text-[var(--gold)]">{indicadas} pessoas</span> entrarem pelo seu código…
        </p>
        <input
          type="range"
          min={1}
          max={30}
          value={indicadas}
          onChange={(e) => setIndicadas(Number(e.target.value))}
          aria-label="Quantas pessoas indicadas, na prévia de afiliados"
          className="mt-2 w-full accent-[var(--gold-fill)]"
        />
        <div className="mt-1 flex items-end justify-between gap-2">
          <span className="text-sm text-[var(--dim)]">comissão estimada no mês</span>
          <span className="text-2xl font-extrabold tabular-nums text-[var(--green)]">
            R$ {ganho.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>
        <p className="mt-1 text-sm text-[var(--dim)]">
          {AFILIADOS_REGRA} — quem você indica também pode indicar.
        </p>
      </div>
      <Feito texto="Arraste e veja: indicar quem você já conhece vira renda recorrente." />
    </PrintDaArea>
  );
}

export function DemoDesafios() {
  const [dias, setDias] = useState([true, true, true, false, false, false, false]);
  const feitos = dias.filter(Boolean).length;
  return (
    <PrintDaArea titulo="Juntos · Desafios">
      <div className="rounded-2xl bg-[var(--surface)] px-3 py-3 ring-1 ring-[var(--border)]/60">
        <div className="flex items-center gap-2">
          <Target size={18} aria-hidden className="shrink-0 text-[var(--gold)]" />
          <p className="min-w-0 flex-1 truncate text-base font-extrabold">
            7 dias sem faltar ao treino
          </p>
          <span className="shrink-0 rounded-full bg-[var(--gold-soft)] px-2 py-0.5 text-xs font-extrabold text-[var(--gold)]">
            +200 pts
          </span>
        </div>
        <p className="mt-1 text-sm text-[var(--dim)]">
          Você, Marina, Carlos e Júlia · termina domingo
        </p>
        <div className="mt-2.5 flex gap-1.5" role="group" aria-label="Dias do desafio na prévia">
          {dias.map((feito, i) => (
            <button
              key={i}
              type="button"
              aria-pressed={feito}
              aria-label={`Dia ${i + 1} do desafio${feito ? ", feito" : ""}. Toque para ${feito ? "desmarcar" : "marcar"} na prévia`}
              onClick={() => setDias((prev) => prev.map((d, j) => (j === i ? !d : d)))}
              className={`flex h-11 flex-1 items-center justify-center rounded-xl text-sm font-extrabold transition-colors ${feito ? "bg-[var(--gold-fill)] text-[#2b1f02]" : "bg-[var(--surface-2)] text-[var(--dim)]"}`}
            >
              {feito ? <Check size={16} strokeWidth={3.2} aria-hidden /> : i + 1}
            </button>
          ))}
        </div>
        <p className="mt-2 text-sm font-bold text-[var(--dim)]">
          {feitos} de 7 dias · {feitos >= 7 ? "desafio completo!" : `faltam ${7 - feitos} para o bônus`}
        </p>
        <div className="mt-1.5">
          <Barra pct={(feitos / 7) * 100} color="var(--gold-fill)" />
        </div>
      </div>
      {feitos >= 7 && <Feito texto="Bônus resgatável e a turma vê sua vitória no Juntos." />}
      <p className="text-sm text-[var(--dim)]">
        Dá para criar o seu: meta, prazo e quem entra — corrida,
        leitura, foco, o que a turma combinar.
      </p>
    </PrintDaArea>
  );
}

export function DemoVida() {
  const [idade, setIdade] = useState(35);
  const vividos = Math.round(idade * 365.25);
  const restantes = Math.round((100 - idade) * 365.25);
  return (
    <PrintDaArea titulo="Sua Vida em Semanas">
      <p className="text-base font-bold">
        Com <span className="text-[var(--cyan)]">{idade} anos</span>, sua vida em quadradinhos:
      </p>
      <div className="grid grid-cols-10 gap-1" aria-hidden>
        {Array.from({ length: 100 }, (_, ano) => (
          <span
            key={ano}
            className="aspect-square rounded-[3px]"
            style={{
              background:
                ano < idade
                  ? ano < 18
                    ? "#5ec8d8"
                    : ano < 40
                      ? "#2fe08c"
                      : ano < 65
                        ? "#ffc21c"
                        : "#ff7ab6"
                  : "color-mix(in srgb, var(--dim) 22%, transparent)",
              outline: ano === idade ? "2px solid var(--text)" : undefined,
            }}
          />
        ))}
      </div>
      <p className="text-sm leading-snug text-[var(--dim)]">
        Cada quadradinho é um ano até os 100, nas cores de cada época
        da vida. Já foram{" "}
        <strong className="text-[var(--text)]">{vividos.toLocaleString("pt-BR")} dias</strong>;
        pela frente, cerca de{" "}
        <strong className="text-[var(--green)]">{restantes.toLocaleString("pt-BR")} dias</strong>.
      </p>
      <label className="block text-sm font-bold" htmlFor="previa-vida-idade">
        Experimente com outra idade
      </label>
      <input
        id="previa-vida-idade"
        type="range"
        min={5}
        max={95}
        value={idade}
        onChange={(e) => setIdade(Number(e.target.value))}
        className="w-full accent-[var(--cyan)]"
      />
      <Feito texto="É o quadro para enxergar o tempo — e decidir o que fazer com ele." />
    </PrintDaArea>
  );
}

export function DemoJogos() {
  const [resposta, setResposta] = useState<boolean | null>(null);
  return (
    <PrintDaArea titulo="Juntos · Jogos">
      <div className="rounded-2xl bg-[var(--surface)] px-3 py-3 ring-1 ring-[var(--border)]/60">
        <p className="text-xs font-extrabold uppercase tracking-wide text-[var(--purple)]">
          Verdadeiro ou mito · duelo com a Júlia
        </p>
        <p className="mt-1.5 text-lg font-extrabold leading-snug">
          “Beber água antes de sentir sede melhora o treino.”
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setResposta(true)}
            aria-pressed={resposta === true}
            className={`rounded-full px-3 py-3 text-base font-extrabold ${resposta === true ? "bg-[var(--green-fill)] text-[#032117]" : "bg-[var(--accent-soft)] text-[var(--green)]"}`}
          >
            Verdadeiro
          </button>
          <button
            type="button"
            onClick={() => setResposta(false)}
            aria-pressed={resposta === false}
            className={`rounded-full px-3 py-3 text-base font-extrabold ${resposta === false ? "bg-[var(--danger-fill)] text-[#2b0f0a]" : "bg-[var(--surface-2)] text-[var(--dim)]"}`}
          >
            Mito
          </button>
        </div>
        {resposta !== null && (
          <p className="anim-pop mt-3 rounded-2xl bg-[var(--purple-soft)] px-3 py-2.5 text-sm leading-snug text-[var(--text)]">
            {resposta
              ? "Acertou: chegar hidratado rende mais e recupera melhor. +30 pts no duelo."
              : "É verdadeiro: chegar hidratado rende mais e recupera melhor. A Júlia leva essa rodada."}
          </p>
        )}
      </div>
      <p className="text-sm text-[var(--dim)]">
        Duelo de quiz por tema contra um amigo, ou Verdadeiro ou Mito
        sozinho — aprender brincando, em dois minutinhos.
      </p>
    </PrintDaArea>
  );
}

export function DemoQuadros() {
  const [cartoes, setCartoes] = useState([
    { titulo: "Ligar para a oficina", etapa: 0 },
    { titulo: "Montar a apresentação", etapa: 1 },
    { titulo: "Pagar o condomínio", etapa: 2 },
  ]);
  const [nova, setNova] = useState("");
  const etapas = ["A fazer", "Fazendo", "Feito"];
  const cores = ["var(--orange)", "var(--blue)", "var(--green)"];
  const criar = () => {
    if (!nova.trim()) return;
    setCartoes((prev) => [...prev, { titulo: nova.trim(), etapa: 0 }]);
    setNova("");
  };
  return (
    <PrintDaArea titulo="Ferramentas · Quadros">
      <div className="grid grid-cols-3 gap-2">
        {etapas.map((etapa, e) => (
          <div key={etapa} className="min-w-0">
            <p
              className="truncate text-sm font-extrabold"
              style={{ color: cores[e] }}
            >
              {etapa}
            </p>
            <div className="mt-1.5 space-y-1.5">
              {cartoes
                .filter((c) => c.etapa === e)
                .map((c) => (
                  <button
                    key={c.titulo}
                    type="button"
                    disabled={e === 2}
                    onClick={() =>
                      setCartoes((prev) =>
                        prev.map((x) =>
                          x.titulo === c.titulo ? { ...x, etapa: e + 1 } : x,
                        ),
                      )
                    }
                    aria-label={
                      e === 2
                        ? `${c.titulo}, feito`
                        : `${c.titulo}. Toque para mover para ${etapas[e + 1]} na prévia`
                    }
                    className="block w-full rounded-xl bg-[var(--surface)] px-2 py-2 text-left text-sm font-bold leading-tight ring-1 ring-[var(--border)]/60 disabled:opacity-70"
                  >
                    {c.titulo}
                    {e < 2 && (
                      <span className="mt-0.5 block text-2xs font-extrabold text-[var(--dim)]">
                        tocar avança →
                      </span>
                    )}
                  </button>
                ))}
            </div>
          </div>
        ))}
      </div>
      <div className="rounded-2xl bg-[var(--surface)] px-3 py-3 ring-1 ring-[var(--orange)]/40">
        <label className="block text-sm font-extrabold text-[var(--orange)]" htmlFor="previa-quadro-tarefa">
          Criar uma tarefa aqui na prévia
        </label>
        <div className="mt-2 flex gap-2">
          <input
            id="previa-quadro-tarefa"
            value={nova}
            onChange={(e) => setNova(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") criar();
            }}
            placeholder="Ex.: reservar o salão"
            className="min-w-0 flex-1 rounded-xl bg-[var(--surface-2)] px-3 py-2.5 text-base outline-none placeholder:text-[var(--dim)]"
          />
          <button
            type="button"
            onClick={criar}
            disabled={!nova.trim()}
            aria-label="Criar tarefa no quadro da prévia"
            className="flex shrink-0 items-center gap-1 rounded-full bg-[var(--orange-fill)] px-3.5 py-2.5 text-base font-extrabold text-[#2b1502] disabled:opacity-50"
          >
            <Plus size={16} strokeWidth={3} aria-hidden /> Criar
          </button>
        </div>
      </div>
      {cartoes.length > 3 && (
        <Feito texto="Cartão criado: toque nele para andar pelas etapas até o Feito." />
      )}
    </PrintDaArea>
  );
}

export function DemoFocoRapido() {
  const [minutos, setMinutos] = useState(25);
  const [rodando, setRodando] = useState(false);
  const [segundos, setSegundos] = useState(0);
  useEffect(() => {
    if (!rodando) return;
    const t = window.setInterval(() => setSegundos((s) => s + 1), 200);
    return () => window.clearInterval(t);
  }, [rodando]);
  const total = minutos * 60;
  const restante = Math.max(0, total - segundos * 15);
  const mm = Math.floor(restante / 60);
  const ss = restante % 60;
  const pct = Math.min(100, ((total - restante) / total) * 100);
  return (
    <PrintDaArea titulo="Ferramentas · Foco rápido">
      <div className="flex items-center gap-3">
        <span
          aria-hidden
          className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full text-lg font-extrabold tabular-nums"
          style={{
            background: `conic-gradient(var(--orange-fill) ${pct}%, var(--surface-2) ${pct}%)`,
            color: "var(--text)",
          }}
        >
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--bg)]">
            {String(mm).padStart(2, "0")}:{String(ss).padStart(2, "0")}
          </span>
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-base font-extrabold leading-tight">Uma coisa de cada vez</p>
          <p className="mt-0.5 text-sm leading-snug text-[var(--dim)]">
            Sessão de concentração no estilo Pomodoro, ligada à sua
            tarefa ou hábito.
          </p>
          <div className="mt-2 flex gap-1.5" role="group" aria-label="Minutos da sessão na prévia">
            {[15, 25, 50].map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={minutos === m}
                onClick={() => {
                  setMinutos(m);
                  setSegundos(0);
                  setRodando(false);
                }}
                className={`rounded-full px-3 py-1.5 text-sm font-extrabold ${minutos === m ? "bg-[var(--orange-fill)] text-[#2b1502]" : "bg-[var(--surface-2)] text-[var(--dim)]"}`}
              >
                {m} min
              </button>
            ))}
          </div>
        </div>
      </div>
      <button
        type="button"
        onClick={() => setRodando((r) => !r)}
        aria-label={rodando ? "Pausar a sessão de foco da prévia" : "Começar a sessão de foco da prévia"}
        className="flex w-full items-center justify-center gap-1.5 rounded-full bg-[var(--orange-fill)] px-4 py-3 text-base font-extrabold text-[#2b1502]"
      >
        <Play size={16} aria-hidden /> {rodando ? "Pausar" : segundos > 0 ? "Continuar" : "Começar agora"}
      </button>
      {pct >= 100 ? (
        <Feito texto="Sessão completa: pontos de foco e o dia anda." />
      ) : (
        <p className="text-sm text-[var(--dim)]">
          Na prévia o relógio anda depressa, só para você ver o ciclo.
        </p>
      )}
    </PrintDaArea>
  );
}

/* Foco do dia (20/12/2026, à noite): bloqueado no Simples
   até ser escolhido num baú; na prévia, escolher a uma
   coisa importante e marcar o check da linha da Hoje */
export function DemoFocoDoDia() {
  const opcoes = [
    { titulo: "Enviar a proposta para o cliente", tipo: "Tarefa", cor: "var(--orange-fill)" },
    { titulo: "Correr 5 km", tipo: "Hábito", cor: "var(--green-fill)" },
    { titulo: "Ligar para a contabilidade", tipo: "Tarefa", cor: "var(--orange-fill)" },
  ];
  const [escolhida, setEscolhida] = useState<number | null>(null);
  const [feito, setFeito] = useState(false);
  const foco = escolhida === null ? null : opcoes[escolhida];
  return (
    <PrintDaArea titulo="Hoje · Foco do dia">
      {foco === null || foco === undefined ? (
        <>
          <p className="text-base font-extrabold leading-tight">
            Qual é a uma coisa de hoje?
          </p>
          <p className="text-sm leading-snug text-[var(--dim)]">
            Toque numa pendência que já existe para ela virar o foco do
            dia, logo de primeira no card inicial da Hoje:
          </p>
          <div className="space-y-2">
            {opcoes.map((opcao, i) => (
              <button
                key={opcao.titulo}
                type="button"
                onClick={() => {
                  setEscolhida(i);
                  setFeito(false);
                }}
                aria-label={`Selecionar ${opcao.titulo} como foco do dia na prévia`}
                className="flex w-full items-center gap-2.5 rounded-2xl bg-[var(--surface)] px-3 py-2.5 text-left ring-1 ring-[var(--border)]/60"
              >
                <Crosshair size={16} aria-hidden style={{ color: opcao.cor }} className="shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-base font-bold leading-tight">
                    {opcao.titulo}
                  </span>
                  <span className="block text-xs font-semibold text-[var(--dim)]">
                    {opcao.tipo} que já existe
                  </span>
                </span>
              </button>
            ))}
          </div>
          <p className="text-sm text-[var(--dim)]">
            Não é obrigatório todo dia: só no dia em que uma coisa
            precisa mesmo sair.
          </p>
        </>
      ) : (
        <>
          <div className="flex items-center gap-2 rounded-2xl bg-[var(--surface)] px-3 py-2.5 ring-1 ring-[var(--border)]/60">
            <Crosshair size={16} aria-hidden style={{ color: foco.cor }} className="shrink-0" />
            <span className="min-w-0 flex-1 truncate text-sm font-bold">
              Foco do dia:{" "}
              <span style={{ color: foco.cor }} className={feito ? "line-through opacity-70" : ""}>
                {foco.titulo}
              </span>
            </span>
            <button
              type="button"
              aria-pressed={feito}
              aria-label={
                feito
                  ? `Desmarcar o foco do dia da prévia, ${foco.titulo}`
                  : `Marcar o foco do dia da prévia como feito, ${foco.titulo}`
              }
              onClick={() => setFeito((v) => !v)}
              className="flex min-h-11 w-11 shrink-0 items-center justify-center"
            >
              <span
                aria-hidden
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition-colors"
                style={{
                  borderColor: foco.cor,
                  background: feito ? foco.cor : "transparent",
                  color: "var(--on-accent)",
                }}
              >
                <Check size={16} strokeWidth={3.2} />
              </span>
            </button>
          </div>
          {feito ? (
            <Feito texto="Foco cumprido: o item ligado marcou junto. Quer escolher mais um?" />
          ) : (
            <p className="text-sm text-[var(--dim)]">
              Ele fica assim, logo de primeira na Hoje — e o assistente
              cobra no fim do dia se ainda não estiver feito. Marque o
              check para ver.
            </p>
          )}
          <button
            type="button"
            onClick={() => {
              setEscolhida(null);
              setFeito(false);
            }}
            aria-label="Trocar o foco do dia da prévia e escolher outra pendência"
            className="text-sm font-bold text-[var(--accent)] underline decoration-current/40 underline-offset-4"
          >
            Escolher outra coisa
          </button>
        </>
      )}
    </PrintDaArea>
  );
}

export function DemoAssistente() {
  const [mensagens, setMensagens] = useState<
    { de: "voce" | "assistente"; texto: string }[]
  >([
    { de: "assistente", texto: "Oi! Posso cobrar, lançar e resumir. Experimente um toque abaixo." },
  ]);
  const agir = (pedido: string, resposta: string) => {
    setMensagens((prev) => [
      ...prev,
      { de: "voce", texto: pedido },
      { de: "assistente", texto: resposta },
    ]);
  };
  return (
    <PrintDaArea titulo="Assistente pessoal">
      <div className="space-y-2" aria-live="polite">
        {mensagens.map((m, i) => (
          <p
            key={i}
            className={`max-w-[88%] rounded-2xl px-3 py-2.5 text-base leading-snug ${m.de === "voce" ? "ml-auto bg-[var(--accent-soft)] text-[var(--text)]" : "bg-[var(--surface)] ring-1 ring-[var(--border)]/60"}`}
          >
            {m.texto}
          </p>
        ))}
      </div>
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() =>
            agir("Gastei R$ 42 no mercado", "Lançado nas Finanças: mercado, R$ 42, hoje. Saldo do mês atualizado.")
          }
          className="rounded-full bg-[var(--surface-2)] px-3 py-2 text-sm font-extrabold text-[var(--text)]"
        >
          “Gastei R$ 42 no mercado”
        </button>
        <button
          type="button"
          onClick={() =>
            agir("O que falta hoje?", "Faltam ler 10 páginas e a caminhada. A chama fecha com mais um hábito.")
          }
          className="rounded-full bg-[var(--surface-2)] px-3 py-2 text-sm font-extrabold text-[var(--text)]"
        >
          “O que falta hoje?”
        </button>
        <button
          type="button"
          onClick={() =>
            agir("Resume minha semana", "Semana forte: 82% dos hábitos, 5 tarefas feitas e a planta perto de virar Galhinho.")
          }
          className="rounded-full bg-[var(--surface-2)] px-3 py-2 text-sm font-extrabold text-[var(--text)]"
        >
          “Resume minha semana”
        </button>
      </div>
    </PrintDaArea>
  );
}

export function DemoConquistas() {
  const [feitos, setFeitos] = useState([false, false]);
  const acesa = feitos.every(Boolean);
  return (
    <PrintDaArea titulo="Eu · Conquistas">
      <div className="flex items-center gap-3 rounded-2xl bg-[var(--surface)] px-3 py-3 ring-1 ring-[var(--border)]/60">
        <span
          aria-hidden
          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full ${acesa ? "anim-flame bg-[var(--gold-soft)] text-[var(--gold)]" : "bg-[var(--surface-2)] text-[var(--dim)]"}`}
        >
          <Flame size={30} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-lg font-extrabold leading-tight">
            {acesa ? "Chama acesa · 12 dias" : "Falta pouco para acender"}
          </p>
          <p className="text-sm text-[var(--dim)]">
            Planta: Broto, a caminho de Mudinha · 2 selos novos
          </p>
        </div>
        <Award size={26} aria-hidden className="shrink-0 text-[var(--gold)]" />
      </div>
      <LinhaCheck
        nome="Treinar 30 minutos"
        detalhe="hábito de hoje"
        feito={feitos[0] ?? false}
        onToggle={() => setFeitos((p) => [!(p[0] ?? false), p[1] ?? false])}
      />
      <LinhaCheck
        nome="Dormir antes das 23h"
        detalhe="hábito de hoje"
        feito={feitos[1] ?? false}
        onToggle={() => setFeitos((p) => [p[0] ?? false, !(p[1] ?? false)])}
        color="var(--purple)"
      />
      {acesa && <Feito texto="Combinado cumprido: chama, pontos e selo de constância." />}
    </PrintDaArea>
  );
}

export function DemoEtiquetas() {
  const [etiquetas, setEtiquetas] = useState([
    { nome: "Trabalho", cor: "#7fb8e8" },
    { nome: "Família", cor: "#ff7ab6" },
    { nome: "Saúde", cor: "#2fe08c" },
  ]);
  const [nome, setNome] = useState("");
  const [cor, setCor] = useState("#ffc21c");
  const cores = ["#ffc21c", "#ffa02e", "#b388ff", "#5ec8d8", "#ff7ab6"];
  const criar = () => {
    if (!nome.trim()) return;
    setEtiquetas((prev) => [...prev, { nome: nome.trim(), cor }]);
    setNome("");
  };
  return (
    <PrintDaArea titulo="Personalização · Etiquetas">
      <div className="flex flex-wrap gap-1.5">
        {etiquetas.map((e) => (
          <span
            key={e.nome}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-extrabold text-[#10231a]"
            style={{ background: e.cor }}
          >
            <Tag size={12} aria-hidden /> {e.nome}
          </span>
        ))}
      </div>
      <div className="rounded-2xl bg-[var(--surface)] px-3 py-3 ring-1 ring-[var(--border)]/60">
        <label className="block text-sm font-extrabold" htmlFor="previa-etiqueta-nome">
          Criar uma etiqueta aqui na prévia
        </label>
        <input
          id="previa-etiqueta-nome"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") criar();
          }}
          placeholder="Ex.: Viagem, Estudos, Casa…"
          className="mt-2 w-full rounded-xl bg-[var(--surface-2)] px-3 py-2.5 text-base outline-none placeholder:text-[var(--dim)]"
        />
        <div className="mt-2.5 flex items-center gap-2" role="group" aria-label="Cor da etiqueta na prévia">
          {cores.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={cor === c}
              aria-label={`Cor ${c} para a etiqueta da prévia`}
              onClick={() => setCor(c)}
              className="h-11 w-11 rounded-full"
              style={{
                background: c,
                outline: cor === c ? "3px solid var(--text)" : undefined,
                outlineOffset: 2,
              }}
            />
          ))}
          <button
            type="button"
            onClick={criar}
            disabled={!nome.trim()}
            className="btn-primary ml-auto flex items-center gap-1 rounded-full px-4 py-2.5 text-base font-extrabold disabled:opacity-50"
          >
            <Plus size={16} strokeWidth={3} aria-hidden /> Criar
          </button>
        </div>
      </div>
      {etiquetas.length > 3 && (
        <Feito texto="Etiqueta pronta para usar em hábitos, tarefas, metas e finanças." />
      )}
    </PrintDaArea>
  );
}

export function DemoPaineisInicial() {
  const [ligados, setLigados] = useState([true, true, false]);
  const [fixado, setFixado] = useState(0);
  const paineis = ["Cumprimento de hábitos", "Tarefas de hoje", "Finanças do mês"];
  return (
    <PrintDaArea titulo="Personalização · Painéis da tela inicial">
      {paineis.map((nome, i) => (
        <div
          key={nome}
          className="flex items-center gap-2.5 rounded-2xl bg-[var(--surface)] px-3 py-2.5 ring-1 ring-[var(--border)]/60"
        >
          <LayoutGrid size={18} aria-hidden className="shrink-0 text-[var(--dim)]" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-base font-bold leading-tight">{nome}</span>
            <span className="block text-sm text-[var(--dim)]">
              {fixado === i ? "fixado no início, sempre aberto" : ligados[i] ? "minimizado embaixo" : "desligado"}
            </span>
          </span>
          <button
            type="button"
            onClick={() => setFixado(i)}
            aria-pressed={fixado === i}
            aria-label={`Fixar ${nome} no início, na prévia`}
            className={`shrink-0 rounded-full px-3 py-2 text-sm font-extrabold ${fixado === i ? "bg-[var(--gold-fill)] text-[#2b1f02]" : "bg-[var(--surface-2)] text-[var(--dim)]"}`}
          >
            Fixar
          </button>
          <button
            type="button"
            role="switch"
            aria-checked={ligados[i] ?? false}
            aria-label={`${nome} ${ligados[i] ? "ligado" : "desligado"} na prévia`}
            onClick={() =>
              setLigados((prev) => prev.map((l, j) => (j === i ? !l : l)))
            }
            className={`relative h-8 w-14 shrink-0 rounded-full transition-colors ${ligados[i] ? "bg-[var(--green-fill)]" : "bg-[var(--surface-2)]"}`}
          >
            <span
              aria-hidden
              className="absolute top-1 h-6 w-6 rounded-full bg-white transition-all"
              style={{ left: ligados[i] ? 26 : 4 }}
            />
          </button>
        </div>
      ))}
      <Feito texto="A Hoje abre do seu jeito: o painel importante primeiro, o resto minimizado." />
    </PrintDaArea>
  );
}

export function DemoOpcoesMais() {
  const [ligadas, setLigadas] = useState([true, true, true, false]);
  const opcoes = ["Hábito", "Tarefa", "Meta", "Lançamento"];
  return (
    <PrintDaArea titulo="Personalização · Opções do botão +">
      <div className="flex flex-wrap gap-1.5">
        {opcoes.map((nome, i) => (
          <button
            key={nome}
            type="button"
            aria-pressed={ligadas[i] ?? false}
            aria-label={`Opção ${nome} do botão mais, ${ligadas[i] ? "aparecendo" : "escondida"} na prévia. Toque para ${ligadas[i] ? "esconder" : "mostrar"}`}
            onClick={() =>
              setLigadas((prev) => prev.map((l, j) => (j === i ? !l : l)))
            }
            className={`rounded-full px-3.5 py-2.5 text-sm font-extrabold ${ligadas[i] ? "bg-[var(--orange-fill)] text-[#2b1502]" : "bg-[var(--surface-2)] text-[var(--dim)] line-through"}`}
          >
            {nome}
          </button>
        ))}
      </div>
      <div className="rounded-2xl bg-[var(--surface)] px-3 py-3 text-center ring-1 ring-[var(--border)]/60">
        <p className="text-sm text-[var(--dim)]">Ao tocar no + , aparece:</p>
        <p className="mt-1 text-base font-extrabold">
          {opcoes.filter((_, i) => ligadas[i]).join(" · ") || "nada — ligue pelo menos uma"}
        </p>
        <span
          aria-hidden
          className="mx-auto mt-2.5 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--orange-fill)] text-[#2b1502]"
        >
          <Plus size={24} strokeWidth={3} />
        </span>
      </div>
      <Feito texto="Só o que você usa, na ordem que você usa." />
    </PrintDaArea>
  );
}

export function DemoConstancia() {
  const [dias, setDias] = useState<boolean[]>(
    Array.from({ length: 28 }, (_, i) => i < 16 && i % 6 !== 5),
  );
  const feitos = dias.filter(Boolean).length;
  return (
    <PrintDaArea titulo="Hábitos · Minha constância">
      <div className="flex items-end justify-between gap-2">
        <p className="text-base font-extrabold">Caminhar 20 minutos</p>
        <p className="shrink-0 text-sm font-bold text-[var(--green)]">
          {feitos} de 28 dias
        </p>
      </div>
      <div className="grid grid-cols-7 gap-1.5" role="group" aria-label="Dias do mês na prévia de constância">
        {dias.map((feito, i) => (
          <button
            key={i}
            type="button"
            aria-pressed={feito}
            aria-label={`Dia ${i + 1}${feito ? ", feito" : ""}. Toque para ${feito ? "desmarcar" : "marcar"} na prévia`}
            onClick={() => setDias((prev) => prev.map((d, j) => (j === i ? !d : d)))}
            className={`flex aspect-square items-center justify-center rounded-lg text-sm font-extrabold transition-colors ${feito ? "bg-[var(--green-fill)] text-[#032117]" : "bg-[var(--surface-2)] text-[var(--dim)]"}`}
          >
            {i + 1}
          </button>
        ))}
      </div>
      <Barra pct={(feitos / 28) * 100} color="var(--green-fill)" />
      <Feito texto="O mês inteiro de cada hábito, dia a dia — constância que se enxerga." />
    </PrintDaArea>
  );
}

export function DemoRetrospectiva() {
  const [mes, setMes] = useState<"passado" | "atual">("passado");
  const [compartilhou, setCompartilhou] = useState(false);
  const dados =
    mes === "passado"
      ? { habitos: "86%", tarefas: 41, chama: "18 dias", planta: "Mudinha" }
      : { habitos: "74%", tarefas: 23, chama: "9 dias", planta: "Broto" };
  return (
    <PrintDaArea titulo="Eu · Retrospectiva do mês">
      <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="Mês da retrospectiva na prévia">
        <button
          type="button"
          aria-pressed={mes === "passado"}
          onClick={() => setMes("passado")}
          className={`rounded-full px-3 py-2 text-sm font-extrabold ${mes === "passado" ? "bg-[var(--purple)] text-[#1d1033]" : "bg-[var(--surface-2)] text-[var(--dim)]"}`}
        >
          Mês passado
        </button>
        <button
          type="button"
          aria-pressed={mes === "atual"}
          onClick={() => setMes("atual")}
          className={`rounded-full px-3 py-2 text-sm font-extrabold ${mes === "atual" ? "bg-[var(--purple)] text-[#1d1033]" : "bg-[var(--surface-2)] text-[var(--dim)]"}`}
        >
          Este mês
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {[
          { rotulo: "Hábitos cumpridos", valor: dados.habitos },
          { rotulo: "Tarefas feitas", valor: String(dados.tarefas) },
          { rotulo: "Maior chama", valor: dados.chama },
          { rotulo: "Planta virou", valor: dados.planta },
        ].map((item) => (
          <div key={item.rotulo} className="rounded-2xl bg-[var(--surface)] px-3 py-3 ring-1 ring-[var(--border)]/60">
            <p className="text-2xl font-extrabold leading-none text-[var(--purple)]">{item.valor}</p>
            <p className="mt-1 text-sm text-[var(--dim)]">{item.rotulo}</p>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => setCompartilhou(true)}
        aria-label="Compartilhar a retrospectiva na prévia"
        className="flex w-full items-center justify-center gap-1.5 rounded-full bg-[var(--purple-soft)] px-4 py-3 text-base font-extrabold text-[var(--purple)]"
      >
        <Send size={16} aria-hidden />
        {compartilhou ? "Cartão pronto para compartilhar" : "Compartilhar o cartão do mês"}
      </button>
      {compartilhou && <Feito texto="Um cartão bonito do seu mês, para guardar ou mostrar." />}
    </PrintDaArea>
  );
}

export function DemoEvolucao() {
  const [pontos, setPontos] = useState(240);
  const estagios = ["Semente", "Broto", "Mudinha", "Galhinho", "Ramo"];
  const indice = Math.min(estagios.length - 1, Math.floor(pontos / 150));
  return (
    <PrintDaArea titulo="Conquistas · Minha evolução">
      <div className="flex items-center gap-3">
        <span
          aria-hidden
          className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--green)]"
          style={{ transform: `scale(${0.85 + indice * 0.12})` }}
        >
          <Sprout size={34} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xl font-extrabold leading-tight">{estagios[indice]}</p>
          <p className="text-sm text-[var(--dim)]">
            {pontos} pontos · {indice >= estagios.length - 1 ? "estágio da prévia completo" : `faltam ${(indice + 1) * 150 - pontos} para ${estagios[indice + 1]}`}
          </p>
          <div className="mt-1.5">
            <Barra pct={((pontos % 150) / 150) * 100} color="var(--green-fill)" />
          </div>
        </div>
      </div>
      <button
        type="button"
        onClick={() => setPontos((p) => p + 60)}
        aria-label="Marcar um hábito e ganhar pontos na prévia de evolução"
        className="btn-primary flex w-full items-center justify-center gap-1.5 rounded-full px-4 py-3 text-base font-extrabold"
      >
        <Check size={16} strokeWidth={3} aria-hidden /> Marcar um hábito · +60 pts
      </button>
      <p className="text-sm text-[var(--dim)]">
        Missões e baús acompanham a planta: ela nunca encolhe, mesmo
        num dia ruim.
      </p>
    </PrintDaArea>
  );
}

export function DemoSelos() {
  const [incentivos, setIncentivos] = useState(1);
  const ganhou = incentivos >= 3;
  return (
    <PrintDaArea titulo="Conquistas · Selos">
      <div className="flex items-center gap-3 rounded-2xl bg-[var(--surface)] px-3 py-3 ring-1 ring-[var(--border)]/60">
        <span
          aria-hidden
          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full ${ganhou ? "anim-pop bg-[var(--gold-fill)] text-[#2b1f02]" : "bg-[var(--surface-2)] text-[var(--dim)]"}`}
        >
          <Medal size={28} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-base font-extrabold leading-tight">
            Selo Incentivador {ganhou ? "· Bronze" : ""}
          </p>
          <p className="text-sm text-[var(--dim)]">
            Incentivar 3 pessoas · {Math.min(incentivos, 3)} de 3
          </p>
          <div className="mt-1.5">
            <Barra pct={(Math.min(incentivos, 3) / 3) * 100} color="var(--gold-fill)" />
          </div>
        </div>
      </div>
      <button
        type="button"
        onClick={() => setIncentivos((n) => n + 1)}
        disabled={ganhou}
        aria-label="Incentivar uma pessoa na prévia de selos"
        className="flex w-full items-center justify-center gap-1.5 rounded-full bg-[var(--pink-soft)] px-4 py-3 text-base font-extrabold text-[var(--pink)] disabled:opacity-70"
      >
        <Heart size={16} aria-hidden />
        {ganhou ? "Selo desbloqueado" : "Incentivar alguém"}
      </button>
      {ganhou && <Feito texto="Selos de incentivar, fazer, comunidade e marcos — bronze, prata e ouro." />}
    </PrintDaArea>
  );
}

/* ---------- conteúdo de cada prévia ---------- */


/* Atividades (20/12/2026, à noite): bloqueada no Simples
   até ser escolhida num baú; na prévia, registrar a corrida
   e ver o hábito do dia andar junto */
export function DemoAtividades() {
  const [registrado, setRegistrado] = useState(false);
  return (
    <PrintDaArea titulo="Ferramentas · Atividades">
      <p className="text-base font-extrabold leading-tight">
        Corrida de hoje · 5,2 km em 31 min
      </p>
      <p className="text-sm leading-snug text-[var(--dim)]">
        Um registro só: marca o hábito do dia, avança a meta ligada e
        entra no histórico da semana.
      </p>
      <LinhaCheck
        nome="Correr"
        detalhe={registrado ? "hábito do dia marcado pelo registro" : "hábito de hoje, esperando o registro"}
        feito={registrado}
        onToggle={() => setRegistrado((v) => !v)}
      />
      <button
        type="button"
        onClick={() => setRegistrado(true)}
        disabled={registrado}
        aria-label="Registrar a corrida de exemplo na prévia de Atividades"
        className="flex w-full items-center justify-center gap-1.5 rounded-full bg-[var(--orange-fill)] px-4 py-3 text-base font-extrabold text-[#2b1502] disabled:opacity-70"
      >
        <Plus size={16} aria-hidden />
        {registrado ? "Atividade registrada" : "Registrar atividade"}
      </button>
      {registrado && (
        <Feito texto="Registrado: hábito marcado, meta andando e semana com 3 atividades." />
      )}
    </PrintDaArea>
  );
}

/* Revisão do dia (20/12/2026, à noite): bloqueada no
   Simples até ser escolhida num baú; na prévia, fechar o
   dia com humor e energia e ver o mapa da semana */
export function DemoRevisao() {
  const humores = ["😞", "😐", "🙂", "😄"];
  const [humor, setHumor] = useState<number | null>(null);
  const semana = [2, 1, 2, 3, 2];
  return (
    <PrintDaArea titulo="Ferramentas · Revisão do dia">
      <p className="text-base font-extrabold leading-tight">
        Como foi o seu dia?
      </p>
      <div className="flex gap-1.5" role="group" aria-label="Humor do dia na prévia da Revisão">
        {humores.map((emoji, i) => (
          <button
            key={emoji}
            type="button"
            aria-pressed={humor === i}
            aria-label={`Marcar humor ${i + 1} de 4 na prévia da Revisão`}
            onClick={() => setHumor(i)}
            className={`flex h-11 flex-1 items-center justify-center rounded-2xl text-xl ${humor === i ? "bg-[var(--cyan-soft)] ring-2 ring-[var(--cyan)]" : "bg-[var(--surface)] ring-1 ring-[var(--border)]/60"}`}
          >
            {emoji}
          </button>
        ))}
      </div>
      <p className="text-sm leading-snug text-[var(--dim)]">
        Seu humor na semana — o mapa de como você estava em cada dia:
      </p>
      <div className="flex items-end gap-1.5" aria-hidden>
        {[...semana, humor ?? 0].map((valor, i) => (
          <span
            key={i}
            className="flex-1 rounded-t-lg bg-[var(--cyan)] transition-all duration-500"
            style={{ height: `${14 + valor * 12}px`, opacity: i === semana.length && humor === null ? 0.25 : 1 }}
          />
        ))}
      </div>
      {humor !== null && (
        <Feito texto="Dia fechado: amanhã você compara humor e o que fez, dia a dia." />
      )}
    </PrintDaArea>
  );
}
