/* Parte social real (aplicativo real, repositório Ritmo): contrato
   entre o app e o servidor (/api/seu-ritmo-social).

   O app continua igual ao protótipo: as telas mexem no estado e
   quem traduz é a ponte (areas/social-ponte.ts), que compara o
   estado antes/depois e manda operações curtas ao servidor. O
   servidor confere o dono de tudo pelo login, grava linha por
   linha e devolve a visão social da pessoa (pessoas, vitórias,
   comunidades, anúncios, mensagens), que a ponte põe de volta
   no estado.

   Ids que vêm do servidor têm prefixo: u (pessoa), v (vitória),
   sc (comunidade), st (tópico), sk (comentário), sa (anúncio).
   Id sem prefixo é a "chave" de algo que a própria pessoa criou
   neste aparelho e o servidor ainda está gravando. */

import type { Community } from "./comunidades-tipos";
import type { MarketplaceListing } from "./marketplace-regras";
import type { Friend, PrivateMessage, Testimonial } from "./pessoas";

export type OpSocial =
  | {
      t: "perfil";
      nome: string;
      cor?: string;
      foto?: string | null;
      interesses: string[];
      sequencia: number;
      pontos: number;
      pontosSemana: number;
      pontosMes: number;
      rankingLigado: boolean;
    }
  | {
      t: "vitoria";
      chave: string;
      titulo: string;
      frase: string;
      icone: string;
      foto: string | null;
      metaNome?: string;
      etiquetas?: string[];
      dia: string;
    }
  | { t: "vitoria_remover"; id: string }
  | { t: "parabens"; vitoria: string; mensagem: string; chave: string }
  | { t: "comentario_vitoria"; vitoria: string; mensagem: string; chave: string }
  | { t: "elogio"; pessoa: string; tipo: string }
  | { t: "depoimento"; pessoa: string; texto: string; chave: string }
  | { t: "conectar"; pessoa: string }
  | { t: "cancelar_pedido"; pessoa: string }
  | { t: "desconectar"; pessoa: string }
  | { t: "bloquear"; pessoa: string }
  | { t: "desbloquear"; pessoa: string }
  | {
      t: "denuncia";
      chave: string;
      alvoTipo: string;
      alvoId: string;
      alvoRotulo: string;
      motivo: string;
      detalhe?: string;
    }
  | { t: "mensagem"; pessoa: string; texto: string; chave: string }
  | { t: "mensagens_lidas"; pessoa: string }
  | {
      t: "comunidade";
      chave: string;
      nome: string;
      descricao: string;
      categoria: string;
      icone: string;
      cor: string;
      foto?: string | null;
      etiquetas?: string[];
    }
  | {
      t: "comunidade_editar";
      id: string;
      nome: string;
      descricao: string;
      categoria: string;
      icone: string;
      cor: string;
      foto?: string | null;
      etiquetas?: string[];
    }
  | { t: "comunidade_remover"; id: string }
  | { t: "entrar"; comunidade: string }
  | { t: "sair"; comunidade: string }
  | {
      t: "topico";
      comunidade: string;
      chave: string;
      titulo: string;
      corpo: string;
      assuntos?: string[];
      foto?: string | null;
    }
  | { t: "topico_editar"; id: string; titulo: string; corpo: string; assuntos?: string[] }
  | { t: "topico_remover"; id: string }
  | { t: "comentario"; topico: string; chave: string; texto: string; foto?: string | null }
  | { t: "comentario_remover"; id: string }
  | { t: "curtir"; alvoTipo: "topico" | "comentario"; alvo: string; curtiu: boolean }
  | {
      t: "enquete";
      comunidade: string;
      chave: string;
      pergunta: string;
      opcoes: { id: string; label: string }[];
    }
  | { t: "votar"; comunidade: string; opcao: string | null }
  | {
      t: "anuncio";
      chave: string;
      tipo: string;
      titulo: string;
      descricao: string;
      preco: string;
      categoria: string;
      etiquetas?: string[];
    }
  | {
      t: "anuncio_editar";
      id: string;
      tipo: string;
      titulo: string;
      descricao: string;
      preco: string;
      categoria: string;
      etiquetas?: string[];
    }
  | { t: "anuncio_remover"; id: string }
  | { t: "interesse"; anuncio: string }
  | {
      t: "desafio";
      chave: string;
      dados: Record<string, unknown>;
      participantes: { pessoa: string; meta: string; alvo: number }[];
    }
  | { t: "desafio_progresso"; desafio: string; feito: number; alvo: number; cumpriu: boolean }
  | { t: "duelo"; chave: string; tipo: "quiz" | "vm"; oponente: string; dados: Record<string, unknown> }
  | { t: "duelo_placar"; duelo: string; placar: number };

/* quem aparece no Juntos: Friend do protótipo, mais o que só o
   aplicativo real precisa saber */
export interface PessoaReal extends Friend {
  /* id da vitória de hoje dela (para dar parabéns/comentar) */
  vitoriaId?: string | null;
  /* ela pediu conexão comigo e espera meu aceite */
  pedidoRecebido?: boolean;
  /* foto de perfil (pequena), quando ela escolheu uma */
  fotoPerfil?: string | null;
}

export interface MinhaVitoria {
  id: string;
  chave: string;
  titulo: string;
  frase: string;
  icone: string;
  foto: string | null;
  metaNome?: string;
  etiquetas?: string[];
  recebidos: { from: string; message: string }[];
}

export interface DesafioReal {
  id: string;
  chave: string;
  criador: string;
  dados: Record<string, unknown>;
  participantes: { id: string; goalLabel: string; done: number; target: number; rewarded: boolean }[];
}

export interface DueloReal {
  id: string;
  chave: string;
  tipo: "quiz" | "vm";
  /* "me" quando fui eu que chamei */
  criador: string;
  outro: { id: string; name: string };
  dados: Record<string, unknown>;
  meuPlacar: number | null;
  placarDele: number | null;
  criadoEm: number;
}

export interface DadosSociais {
  eu: string;
  hoje: string;
  /* conexões, pedidos enviados e recebidos */
  pessoas: PessoaReal[];
  /* nome/cor de quem aparece em comunidade, anúncio ou mensagem */
  diretorio: Record<string, { name: string; initials: string; color: string; photo?: string | null }>;
  minhasVitorias: MinhaVitoria[];
  comunidades: Community[];
  anuncios: MarketplaceListing[];
  meusInteresses: string[];
  mensagens: PrivateMessage[];
  depoimentosParaMim: Testimonial[];
  elogiosRecebidos: Record<string, number>;
  bloqueados: string[];
  denuncias: { chave: string; status: "recebida" | "em análise" | "resolvida" }[];
  desafios: DesafioReal[];
  duelos: DueloReal[];
  /* moderação: a pessoa está silenciada e não publica */
  silenciado: boolean;
}

export interface RespostaSync {
  ok: boolean;
  /* impressão digital da visão social: igual à última = nada mudou */
  hash?: string;
  /* true quando nada mudou desde a última: "dados" não vem */
  igual?: boolean;
  dados: DadosSociais;
  /* operações recusadas (ex.: conta silenciada), para a tela avisar */
  recusadas: { t: string; motivo: string }[];
}
