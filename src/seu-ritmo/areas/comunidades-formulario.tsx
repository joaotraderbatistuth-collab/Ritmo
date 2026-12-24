/* Praça — formulário e peças de comunidade: autor, iconezinho,
   pilha de membros e o formulário de criar/editar comunidade.
   Separado de comunidades.tsx na auditoria de 20/12/2026, com
   conteúdo idêntico: a tela da Praça importa daqui e reexporta
   para quem já importava de comunidades.tsx. No aplicativo
   real grava em communities/community_members (modelo-dados.ts);
   foto vira arquivo próprio com chave na linha. */
import { Avatar, HabitIcon, myInitials, myName, myPhoto } from "./compartilhado";
import { COMMUNITY_COLORS, COMMUNITY_NAME_IDEAS } from "./comunidades-exemplos";
import type { Community } from "./comunidades-tipos";
import type { SimState } from "./estado";
import type { IconKey } from "./habitos-tipos";
import { fileToPhotoDataUrl } from "./juntos-pessoas";
import { Camera, Check, Plus, X } from "lucide-react";
import { stageTextColor } from "./quadros-regras";
import { useId, useRef, useState, type ChangeEvent } from "react";

export type PeopleQuickFilter = "todos" | "proximos" | "hoje" | "pendentes";


/* ---------- aba Comunidades: fórum estilo Orkut ----------
   Entrar numa comunidade, abrir tópicos, comentar, curtir e votar
   na enquete. Criar comunidade é nome divertido, descrição,
   categoria, ícone e cor — e ela já nasce com você participando. */

export function communityAuthor(
  state: SimState,
  authorId: string,
): { name: string; initials: string; color: string; isMe: boolean; photoUrl?: string | null } {
  if (authorId === "me") {
    return { name: myName(state), initials: myInitials(state), color: "#0b6e4f", isMe: true, photoUrl: myPhoto(state) };
  }
  const friend = state.friends.find((f) => f.id === authorId);
  if (friend) {
    return { name: friend.name, initials: friend.initials, color: friend.color, isMe: false };
  }
  /* aplicativo real: quem não é conexão vem do diretório do servidor */
  const publica = state.pessoasPublicas?.[authorId];
  if (publica) {
    return { name: publica.name, initials: publica.initials, color: publica.color, isMe: false, photoUrl: publica.photo ?? null };
  }
  return { name: "Alguém da comunidade", initials: "?", color: "#5b8a72", isMe: false };
}

export function CommunityTile({ community, size = 52 }: { community: Community; size?: number }) {
  if (community.image) {
    return (
      <img loading="lazy" decoding="async"
        src={community.image}
        alt=""
        aria-hidden
        className="shrink-0 rounded-3xl object-cover"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <span
      aria-hidden
      className="flex shrink-0 items-center justify-center rounded-3xl"
      style={{
        width: size,
        height: size,
        background: community.color,
        color: stageTextColor(community.color),
      }}
    >
      <HabitIcon icon={community.icon} size={Math.round(size * 0.46)} />
    </span>
  );
}

export function MemberStack({
  state,
  memberIds,
  onOpenProfile,
}: {
  state: SimState;
  memberIds: string[];
  onOpenProfile?: (id: string) => void;
}) {
  const shown = memberIds.slice(0, 5);
  const extra = memberIds.length - shown.length;
  return (
    <span className="flex items-center">
      {shown.map((id, i) => {
        const author = communityAuthor(state, id);
        const avatar = (
          <Avatar initials={author.initials} color={author.color} size={28} photoUrl={author.photoUrl} />
        );
        if (!author.isMe && onOpenProfile) {
          return (
            <button
              key={id}
              type="button"
              onClick={() => onOpenProfile(id)}
              aria-label={`Ver perfil de ${author.name}`}
              className={`min-h-0 rounded-full ring-2 ring-[var(--surface)] ${i > 0 ? "-ml-2" : ""}`}
            >
              {avatar}
            </button>
          );
        }
        return (
          <span
            key={id}
            aria-hidden
            className={`rounded-full ring-2 ring-[var(--surface)] ${i > 0 ? "-ml-2" : ""}`}
          >
            {avatar}
          </span>
        );
      })}
      {extra > 0 && (
        <span className="-ml-2 flex h-7 min-w-7 items-center justify-center rounded-full bg-[var(--surface-2)] px-1 text-xs font-bold text-[var(--dim)] ring-2 ring-[var(--surface)]">
          +{extra}
        </span>
      )}
    </span>
  );
}

export interface CommunityFormValues {
  name: string;
  description: string;
  category: string;
  icon: IconKey;
  color: string;
  image: string | null;
  isNewCategory: boolean;
}

export const COMMUNITY_ICON_OPTIONS: { key: IconKey; label: string }[] = [
  { key: "moon", label: "Lua" },
  { key: "sun", label: "Sol" },
  { key: "coffee", label: "Café" },
  { key: "run", label: "Corrida" },
  { key: "book", label: "Livro" },
  { key: "dumbbell", label: "Treino" },
  { key: "meditate", label: "Calma" },
  { key: "music", label: "Música" },
  { key: "write", label: "Escrita" },
  { key: "bike", label: "Bicicleta" },
  { key: "walk", label: "Caminhada" },
  { key: "water", label: "Água" },
];

export function CommunityForm({
  title,
  submitLabel,
  categories,
  initial,
  showIdeas,
  onSubmit,
  onCancel,
}: {
  title: string;
  submitLabel: string;
  categories: string[];
  initial: CommunityFormValues;
  showIdeas: boolean;
  onSubmit: (values: CommunityFormValues) => string | null;
  onCancel: () => void;
}) {
  const [name, setName] = useState(initial.name);
  const [description, setDescription] = useState(initial.description);
  const [category, setCategory] = useState(initial.category);
  const [addingCategory, setAddingCategory] = useState(false);
  const [newCategory, setNewCategory] = useState("");
  const [icon, setIcon] = useState<IconKey>(initial.icon);
  const [color, setColor] = useState(initial.color);
  const [image, setImage] = useState<string | null>(initial.image);
  const photoRef = useRef<HTMLInputElement>(null);

  async function onPhoto(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const dataUrl = await fileToPhotoDataUrl(file);
    if (dataUrl) setImage(dataUrl);
    else setError("Não consegui ler essa foto. Tente outra imagem.");
  }
  const [error, setError] = useState<string | null>(null);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");

  function submit() {
    const cleanName = name.trim();
    if (!cleanName) {
      setError("Dê um nome para a comunidade — pode ser divertido, tipo “Eu odeio acordar cedo”.");
      return;
    }
    const cleanCategory = addingCategory ? newCategory.trim() : category;
    if (!cleanCategory) {
      setError("Escreva o nome da nova categoria ou escolha uma da lista.");
      return;
    }
    const problem = onSubmit({
      name: cleanName.slice(0, 60),
      description: description.trim().slice(0, 220),
      category: cleanCategory.slice(0, 30),
      icon,
      color,
      image,
      isNewCategory: addingCategory,
    });
    setError(problem);
  }

  return (
    <section
      aria-label={title}
      className="anim-rise mt-4 rounded-3xl border border-[var(--accent)]/50 bg-[var(--surface)] px-4 py-4"
    >
      <h2 className="text-lg font-extrabold" style={{ fontFamily: "var(--font-display)" }}>
        {title}
      </h2>
      <form
        className="mt-3"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <label htmlFor={`com-nome-${uid}`} className="text-sm font-semibold">
          Nome da comunidade
        </label>
        <input
          id={`com-nome-${uid}`}
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={60}
          placeholder="Ex.: Eu odeio acordar cedo"
          autoComplete="off"
          className="mt-1.5 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
        />
        {showIdeas && (
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Ideias de nome divertido">
            {COMMUNITY_NAME_IDEAS.map((idea) => (
              <button
                key={idea}
                type="button"
                aria-label={`Usar o nome ${idea}`}
                onClick={() => setName(idea)}
                className="h-11 rounded-full bg-[var(--surface-2)] px-3.5 text-sm font-semibold text-[var(--accent)]"
              >
                {idea}
              </button>
            ))}
          </div>
        )}

        <label htmlFor={`com-desc-${uid}`} className="mt-4 block text-sm font-semibold">
          Sobre o que é? <span className="font-normal text-[var(--dim)]">(opcional)</span>
        </label>
        <textarea
          id={`com-desc-${uid}`}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={220}
          rows={2}
          placeholder="Conta em uma frase quem vai se sentir em casa aqui."
          className="mt-1.5 w-full resize-none rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
        />

        <p className="mt-4 text-sm font-semibold" id={`com-cat-label-${uid}`}>
          Categoria
        </p>
        <div className="mt-2 flex flex-wrap gap-2" role="group" aria-labelledby={`com-cat-label-${uid}`}>
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={!addingCategory && category === item}
              aria-label={`Categoria ${item}`}
              onClick={() => {
                setCategory(item);
                setAddingCategory(false);
              }}
              className={`h-11 rounded-full px-4 text-sm font-bold ${
                !addingCategory && category === item
                  ? "bg-[var(--accent)] text-[var(--on-accent)]"
                  : "bg-[var(--surface-2)] text-[var(--dim)]"
              }`}
            >
              {item}
            </button>
          ))}
          <button
            type="button"
            aria-pressed={addingCategory}
            aria-label="Adicionar uma nova categoria"
            onClick={() => setAddingCategory(true)}
            className={`flex h-11 items-center gap-1 rounded-full px-4 text-sm font-bold ${
              addingCategory
                ? "bg-[var(--accent)] text-[var(--on-accent)]"
                : "bg-[var(--surface-2)] text-[var(--accent)]"
            }`}
          >
            <Plus size={16} strokeWidth={3} aria-hidden /> adicionar uma nova
          </button>
        </div>
        {addingCategory && (
          <>
            <label htmlFor={`com-nova-cat-${uid}`} className="sr-only">
              Nome da nova categoria
            </label>
            <input
              id={`com-nova-cat-${uid}`}
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              maxLength={30}
              placeholder="Nome da nova categoria"
              autoComplete="off"
              className="mt-2 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3 text-base outline-none placeholder:text-[var(--dim)] focus:border-[var(--accent)]"
            />
            <p className="mt-1.5 text-sm text-[var(--dim)]">
              A categoria nova entra na lista para as próximas comunidades.
            </p>
          </>
        )}

        <p className="mt-4 text-sm font-semibold" id={`com-icon-label-${uid}`}>
          Foto de perfil da comunidade
        </p>
        <div className="mt-2 flex items-center gap-3">
          <input
            ref={photoRef}
            type="file"
            accept="image/*"
            className="sr-only"
            aria-label="Adicionar a foto de perfil da comunidade"
            onChange={onPhoto}
          />
          {image ? (
            <img loading="lazy" decoding="async"
              src={image}
              alt="Prévia da foto de perfil da comunidade"
              className="h-14 w-14 shrink-0 rounded-3xl object-cover"
            />
          ) : (
            <span
              aria-hidden
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-3xl"
              style={{ background: color, color: stageTextColor(color) }}
            >
              <HabitIcon icon={icon} size={26} />
            </span>
          )}
          <div className="min-w-0">
            <button
              type="button"
              aria-label={image ? "Trocar a foto de perfil da comunidade" : "Adicionar a foto de perfil da comunidade"}
              onClick={() => photoRef.current?.click()}
              className="flex h-11 items-center gap-2 rounded-full bg-[var(--surface-2)] px-4 text-sm font-bold text-[var(--accent)]"
            >
              <Camera size={16} aria-hidden /> {image ? "Trocar foto de perfil" : "Foto de perfil"}
            </button>
            {image && (
              <button
                type="button"
                aria-label="Remover a foto de perfil e voltar ao ícone"
                onClick={() => setImage(null)}
                className="mt-1 flex h-11 items-center gap-1 rounded-full px-3 text-sm font-semibold text-[var(--dim)]"
              >
                <X size={16} aria-hidden /> Voltar ao ícone
              </button>
            )}
          </div>
        </div>
        <p className="mt-2 text-sm text-[var(--dim)]">
          {image
            ? "Essa é a foto de perfil da comunidade: aparece no lugar do ícone, nos cartões e na página dela."
            : "Sem foto de perfil, vale o ícone escolhido abaixo."}
        </p>
        <div className="mt-2 flex flex-wrap gap-2" role="group" aria-labelledby={`com-icon-label-${uid}`}>
          {COMMUNITY_ICON_OPTIONS.map((option) => (
            <button
              key={option.key}
              type="button"
              aria-pressed={!image && icon === option.key}
              aria-label={`Ícone ${option.label}`}
              onClick={() => {
                setIcon(option.key);
                setImage(null);
              }}
              className={`flex h-11 w-11 items-center justify-center rounded-2xl ${
                !image && icon === option.key
                  ? "bg-[var(--accent)] text-[var(--on-accent)]"
                  : "bg-[var(--surface-2)] text-[var(--dim)]"
              }`}
            >
              <HabitIcon icon={option.key} size={20} />
            </button>
          ))}
        </div>

        <p className="mt-4 text-sm font-semibold" id={`com-cor-label-${uid}`}>
          Cor
        </p>
        <div className="mt-2 flex flex-wrap gap-2" role="group" aria-labelledby={`com-cor-label-${uid}`}>
          {COMMUNITY_COLORS.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={color === item}
              aria-label={`Cor ${item}`}
              onClick={() => setColor(item)}
              className={`flex h-11 w-11 items-center justify-center rounded-full ${
                color === item ? "ring-2 ring-[var(--text)] ring-offset-2 ring-offset-[var(--surface)]" : ""
              }`}
              style={{ background: item, color: stageTextColor(item) }}
            >
              {color === item && <Check size={18} strokeWidth={3} aria-hidden />}
            </button>
          ))}
        </div>

        {error && (
          <p role="alert" className="mt-3 text-sm font-medium text-[var(--danger)]">
            {error}
          </p>
        )}
        <div className="mt-4 flex gap-2">
          <button
            type="submit"
            aria-label={submitLabel}
            className="btn-primary h-12 flex-1 rounded-full text-base font-extrabold"
          >
            {submitLabel}
          </button>
          <button
            type="button"
            aria-label="Cancelar"
            onClick={onCancel}
            className="h-12 rounded-full bg-[var(--surface-2)] px-5 text-base font-semibold text-[var(--dim)]"
          >
            Cancelar
          </button>
        </div>
      </form>
    </section>
  );
}

