import { createFileRoute } from '@tanstack/react-router';
import appCss from '../styles.css?url';
import { FoundersPage } from '../components/FoundersPage.js';

// Página inicial da fase de validação: cadastro dos 50 Fundadores (acesso vitalício).
// A página de vendas completa continua em /vendas.
export const Route = createFileRoute('/')({
  head: () => ({ links: [{ rel: 'stylesheet', href: appCss }] }),
  component: FoundersPage,
});
