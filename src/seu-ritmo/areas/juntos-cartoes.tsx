/* Juntos → cartões de pessoa e de postagem própria, chip de pessoa e leitura de foto escolhida reduzida no cliente (no real, foto vira arquivo próprio com chave no registro). Submódulo extraído de juntos-pessoas.tsx em 20/12/2026 (fatiamento aprovado pelo Maurício), com o conteúdo idêntico — só mudou de arquivo; quem importava continua importando do arquivo de origem, que reexporta. */
import { Avatar, HabitIcon, myInitials, myPhoto } from "./compartilhado";
import { isSimpleMode, type SimState } from "./estado";
import { LabelChips, LabelEditor } from "./etiquetas";
import { PlantIcon, RhythmFlame, levelInfo } from "./gamificacao";
import { friendInterests, friendPostPhoto, interestIcon, type Friend, type MyPost } from "./pessoas";
import { ChevronRight, Heart, Star, Target, Trash2 } from "lucide-react";
import { useState, type ReactNode } from "react";
import { CheerControls, ReceivedCheers } from "./juntos-incentivos";

export function FriendCard({
  friend,
  onCheer,
  onConnect,
  compact = false,
  onOpenProfile,
  onPrivate,
  friends,
  myInitials: mineInitials,
  myPhoto: minePhoto,
  simpleMode = false,
}: {
  friend: Friend;
  onCheer: (id: string, message?: string) => void;
  onConnect?: (id: string) => void;
  compact?: boolean;
  onOpenProfile?: (id: string) => void;
  /* enviar mensagem no privado direto do cartão (Quem já fez hoje) */
  onPrivate?: (id: string) => void;
  friends?: Friend[];
  myInitials?: string;
  myPhoto?: string | null;
  /* Modo Simples: cartão sem planta nem pontos, só chama/dias */
  simpleMode?: boolean;
}) {
  const level = levelInfo(friend.points);
  const notDone = friend.doneToday === false;
  /* Quem já fez hoje enxuto: reduzido por padrão, só o básico;
     detalhes ao tocar */
  const [detailsOpen, setDetailsOpen] = useState(false);
  const showDetails = !compact || detailsOpen;

  const header = (
    <>
      <Avatar initials={friend.initials} color={friend.color} size={compact ? 40 : 52} />
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
          <span className="text-base font-extrabold text-[var(--text)]">{friend.name}</span>
          {friend.close && !compact && (
            <span className="flex items-center gap-1 rounded-full bg-[var(--gold-soft)] px-2 py-0.5 text-xs font-bold text-[var(--gold)]">
              <Star size={12} fill="currentColor" aria-hidden /> amigo próximo
            </span>
          )}
        </span>
        {/* nome em branco, atividade em laranja e os ícones
            de baixo em verde */}
        <span className="block text-base font-bold leading-snug" style={{ color: "var(--orange)" }}>
          {friend.action}
          {friend.whenLabel && <span className="text-sm font-normal text-[var(--dim)]"> · {friend.whenLabel}</span>}
        </span>
        {showDetails && (
          <span className="line-clamp-2 text-sm" style={{ color: "var(--orange)" }}>{friend.detail}</span>
        )}
        {showDetails && friendInterests(friend).length > 0 && (
          <span className="mt-1.5 flex flex-wrap gap-1.5">
            {friendInterests(friend).slice(0, 3).map((label) => {
              const InterestIcon = interestIcon(label);
              return (
                <span
                  key={label}
                  className="flex items-center gap-1 rounded-full bg-[var(--green-soft)] px-2 py-0.5 text-xs font-bold text-[var(--green)]"
                >
                  <InterestIcon size={12} aria-hidden /> {label}
                </span>
              );
            })}
          </span>
        )}
        {showDetails && (
        <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm font-medium">
          {!compact && !simpleMode && (
            <span className="flex items-center gap-1">
              <PlantIcon level={level.index} size={22} />
              <span className="whitespace-nowrap font-extrabold text-[var(--text)]">{level.level.name}</span>
            </span>
          )}
          {friend.streak > 0 ? (
            <span className="flex items-center gap-1 whitespace-nowrap font-bold" style={{ color: "var(--orange)" }}>
              <RhythmFlame level={level.index} size={18} /> {friend.streak} dias seguidos
            </span>
          ) : (
            <span className="whitespace-nowrap font-bold" style={{ color: "var(--orange)" }}>começando agora</span>
          )}
          <span className="whitespace-nowrap font-normal" style={{ color: "var(--orange)" }}>mantendo {friend.since}</span>
        </span>
        )}
      </span>
      {(() => {
        const photo = friendPostPhoto(friend);
        return photo ? (
          <span className="relative shrink-0">
            <img loading="lazy" decoding="async"
              src={photo.src}
              alt=""
              className="h-12 w-12 rounded-2xl object-cover ring-1 ring-[var(--border)]"
              style={{ objectPosition: photo.position }}
            />
            <span
              aria-hidden
              className="absolute -bottom-1.5 -left-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--green-soft)] text-[var(--green)] ring-2 ring-[var(--surface)]"
            >
              <HabitIcon icon={friend.icon} size={14} />
            </span>
          </span>
        ) : (
          <span
            aria-hidden
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--green-soft)] text-[var(--green)]"
          >
            <HabitIcon icon={friend.icon} size={16} />
          </span>
        );
      })()}
    </>
  );

  if (compact) {
    return (
      <article className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-3">
        <button
          type="button"
          onClick={() => onOpenProfile?.(friend.id)}
          aria-label={`Ver perfil de ${friend.name}`}
          className="flex w-full items-center gap-3 text-left"
        >
          {header}
          <ChevronRight size={20} className="shrink-0 text-[var(--dim)]" aria-hidden />
        </button>
        <CheerControls
          friend={friend}
          onCheer={onCheer}
          onConnect={onConnect}
          compact
          onPrivate={onPrivate}
          detailsOpen={detailsOpen}
          onToggleDetails={() => setDetailsOpen((open) => !open)}
          myInitials={mineInitials}
          myPhoto={minePhoto}
        />
      </article>
    );
  }

  /* cartão de feed: quem fez, a conquista em destaque (foto quando
     houver), planta e corrente, e incentivar de um toque */
  return (
    <article className="overflow-hidden rounded-[28px] border border-[var(--border)] bg-[var(--surface)]">
      <button
        type="button"
        onClick={() => onOpenProfile?.(friend.id)}
        aria-label={`Ver perfil de ${friend.name}`}
        className="flex w-full items-center gap-3 px-4 py-3.5 text-left"
      >
        <Avatar initials={friend.initials} color={friend.color} size={44} />
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="text-base font-bold">{friend.name}</span>
            {friend.close && (
              <span className="flex items-center gap-1 rounded-full bg-[var(--gold-soft)] px-2 py-0.5 text-xs font-bold text-[var(--gold)]">
                <Star size={12} fill="currentColor" aria-hidden /> amigo próximo
              </span>
            )}
          </span>
          <span className="block text-sm text-[var(--dim)]">
            {friend.whenLabel ?? "hoje"} · mantendo {friend.since}
          </span>
        </span>
        {!simpleMode && (
          <span className="flex shrink-0 items-center gap-1 rounded-full bg-[var(--surface-2)] px-2.5 py-1.5 text-sm font-bold text-[var(--green)]">
            <PlantIcon level={level.index} size={20} /> {level.level.name}
          </span>
        )}
        <ChevronRight size={20} className="shrink-0 text-[var(--dim)]" aria-hidden />
      </button>

      {(() => {
        const photo = friendPostPhoto(friend);
        return photo ? (
          <div className="relative">
            <img loading="lazy" decoding="async"
              src={photo.src}
              alt={`Foto da conquista de ${friend.name}: ${friend.action}`}
              className="h-48 w-full object-cover"
              style={{ objectPosition: photo.position }}
            />
            <span
              aria-hidden
              className="absolute bottom-3 left-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/55 text-[var(--green)] ring-1 ring-white/25 backdrop-blur-sm"
            >
              <HabitIcon icon={friend.icon} size={16} />
            </span>
          </div>
        ) : (
          <div
            aria-hidden
            className="relative flex h-20 items-center justify-center overflow-hidden"
            style={{
              background: `linear-gradient(135deg, ${friend.color}33 0%, var(--accent-soft) 55%, var(--surface-2) 100%)`,
            }}
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--surface)]/70 text-[var(--accent)] ring-1 ring-[var(--border)]">
              <HabitIcon icon={friend.icon} size={18} />
            </span>
            {!simpleMode && (
              <span className="absolute bottom-2.5 right-3">
                <PlantIcon level={level.index} size={30} />
              </span>
            )}
          </div>
        );
      })()}

      <div className="px-4 pb-4 pt-3.5">
        <p className={`text-lg font-bold leading-snug ${notDone ? "text-[var(--gold)]" : ""}`}>
          {friend.action}
        </p>
        {friend.detail && <p className="mt-0.5 text-base text-[var(--dim)]">{friend.detail}</p>}
        <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium">
          {!simpleMode && (
            <span className="flex items-center gap-1.5">
              <PlantIcon level={level.index} size={22} />
              <span className="font-bold text-[var(--green)]">{level.level.name}</span>
            </span>
          )}
          {friend.streak > 0 ? (
            <span className="flex items-center gap-1 text-[var(--accent)]">
              <RhythmFlame level={level.index} size={18} /> {friend.streak} dias seguidos
            </span>
          ) : (
            <span className="text-[var(--accent)]">começando agora</span>
          )}
        </p>
        <ReceivedCheers friend={friend} friends={friends} onOpenProfile={onOpenProfile} />
        <CheerControls friend={friend} onCheer={onCheer} onConnect={onConnect} myInitials={mineInitials} myPhoto={minePhoto} simpleMode={simpleMode} />
      </div>
    </article>
  );
}

/* Sua conquista no feed de hoje */
export function OwnPostCard({
  post,
  state,
  onDelete,
  onSetLabels,
  compact = false,
  onOpenProfile,
}: {
  post: MyPost;
  state: SimState;
  onDelete?: (id: string) => void;
  onSetLabels?: (postId: string, selected: string[], allLabels: string[]) => void;
  compact?: boolean;
  onOpenProfile?: (id: string) => void;
}) {
  const level = levelInfo(state.points);
  const simpleMode = isSimpleMode(state);
  const received = post.received ?? [];
  return (
    <article className="overflow-hidden rounded-3xl border border-[var(--accent)]/40 bg-[var(--surface)]">
      {post.photoDataUrl && !compact && (
        <div className="relative">
          <img loading="lazy" decoding="async" src={post.photoDataUrl} alt={`Foto da sua conquista: ${post.title}`} className="h-44 w-full object-cover" />
          <span
            aria-hidden
            className="absolute bottom-3 left-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/55 text-[var(--green)] ring-1 ring-white/25 backdrop-blur-sm"
          >
            <HabitIcon icon={post.icon} size={16} />
          </span>
        </div>
      )}
      <div className="px-4 py-4">
        <div className="flex items-center gap-3">
          <Avatar initials={myInitials(state)} color="#0b6e4f" size={compact ? 44 : 48} photoUrl={myPhoto(state)} />
          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-center gap-x-2">
              <span className="text-base font-semibold">Você</span>
              <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-xs font-bold text-[var(--accent)]">
                sua conquista
              </span>
            </p>
            <p className="text-base leading-snug">
              {/* no “Quem já fez hoje”: nome em branco, atividade
                  em laranja, ícones em verde (como nos amigos) */}
              <span style={compact ? { color: "#ff9a1f" } : undefined} className={compact ? "font-bold" : undefined}>
                {post.title}
              </span>{" "}
              <span className="text-sm text-[var(--dim)]">· agora há pouco</span>
            </p>
            {post.phrase && <p className="text-sm text-[var(--dim)]">“{post.phrase}”</p>}
            {post.goalName && (
              <p className="mt-0.5 flex items-center gap-1 text-sm font-medium text-[var(--accent)]">
                <Target size={14} aria-hidden /> rumo a: {post.goalName}
              </p>
            )}
            <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm font-medium">
              {!compact && !simpleMode && (
                <span className="flex items-center gap-1">
                  <PlantIcon level={level.index} size={22} />
                  <span className="font-bold text-[var(--green)]">{level.level.name}</span>
                </span>
              )}
              {state.settings.showStreak && (
                <span className="flex items-center gap-1 text-[var(--accent)]">
                  <RhythmFlame level={level.index} size={18} /> {state.streak} dias seguidos
                </span>
              )}
            </p>
          </div>
          {compact && post.photoDataUrl ? (
            <span className="relative shrink-0">
              <img loading="lazy" decoding="async"
                src={post.photoDataUrl}
                alt=""
                className="h-14 w-14 rounded-2xl object-cover ring-1 ring-[var(--border)]"
              />
              <span
                aria-hidden
                className="absolute -bottom-1.5 -left-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--green-soft)] text-[var(--green)] ring-2 ring-[var(--surface)]"
              >
                <HabitIcon icon={post.icon} size={14} />
              </span>
            </span>
          ) : (
            <span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-2)] text-[var(--accent)]">
              <HabitIcon icon={post.icon} size={16} />
            </span>
          )}
        </div>
        {simpleMode ? null : onSetLabels && !compact ? (
          <div className="mt-3">
            <LabelEditor
              allLabels={state.labels}
              selected={post.labels ?? []}
              itemLabel={`a conquista ${post.title}`}
              onChange={(selected, allLabels) =>
                onSetLabels(post.id, selected, allLabels)
              }
            />
          </div>
        ) : (
          <LabelChips labels={post.labels} />
        )}
        <div className="mt-3 rounded-2xl bg-[var(--surface-2)] px-3.5 py-3">
          {received.length > 0 ? (
            <>
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[var(--dim)]">
                <Heart size={14} className="text-[var(--accent)]" aria-hidden />
                Incentivos recebidos · {received.length}
              </p>
              <ul className="mt-1.5 space-y-1">
                {received.map((item, i) => {
                  const fromId = state.friends.find(
                    (f) => f.name === item.from || f.name.split(" ")[0] === item.from,
                  )?.id;
                  return (
                    <li key={`${item.from}-${i}`} className="text-sm leading-snug">
                      {fromId && onOpenProfile ? (
                        <button
                          type="button"
                          onClick={() => onOpenProfile(fromId)}
                          aria-label={`Ver perfil de ${item.from}`}
                          className="min-h-0 font-semibold underline decoration-dotted underline-offset-2"
                        >
                          {item.from}
                        </button>
                      ) : (
                        <span className="font-semibold">{item.from}</span>
                      )}{" "}
                      <span className="text-[var(--dim)]">“{item.message}”</span>
                    </li>
                  );
                })}
              </ul>
            </>
          ) : (
            <p className="flex items-center gap-1.5 text-sm text-[var(--dim)]">
              <Heart size={16} className="shrink-0 text-[var(--accent)]" aria-hidden />
              Seus amigos já podem incentivar esta conquista.
            </p>
          )}
          {onDelete && (
            <div className="mt-2 flex justify-end">
              <button
                type="button"
                onClick={() => onDelete(post.id)}
                aria-label={`Excluir minha conquista: ${post.title}`}
                className="flex shrink-0 items-center gap-1 rounded-full px-2 py-1.5 text-sm font-medium text-[var(--dim)]"
              >
                <Trash2 size={16} aria-hidden /> Excluir
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

export function PeopleChip({
  active,
  onClick,
  ariaLabel,
  children,
}: {
  active: boolean;
  onClick: () => void;
  ariaLabel?: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={ariaLabel}
      onClick={onClick}
      className={`flex items-center gap-1.5 rounded-full px-3.5 py-2.5 text-sm font-semibold ${
        active ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-[var(--surface-2)] text-[var(--text)]"
      }`}
    >
      {children}
    </button>
  );
}

/* Foto da conquista: reduz antes de guardar, para caber no estado salvo */
export async function fileToPhotoDataUrl(file: File): Promise<string | null> {
  try {
    const url = URL.createObjectURL(file);
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("foto inválida"));
      image.src = url;
    });
    const max = 480;
    const scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const context = canvas.getContext("2d");
    URL.revokeObjectURL(url);
    if (!context) return null;
    context.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.68);
  } catch {
    return null;
  }
}

/* Perfil simples da pessoa: planta, corrente, metas e conquistas recentes */
/* Depoimentos estilo Orkut, no fim do perfil público: quem visita
   clica, escreve um depoimento para a pessoa e ele aparece no perfil */
