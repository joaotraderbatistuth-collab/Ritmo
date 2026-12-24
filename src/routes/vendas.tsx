import { createFileRoute } from '@tanstack/react-router';
import appCss from '../styles.css?url';
import { SalesPage } from '../components/SalesPage.js';

export const Route = createFileRoute('/vendas')({
  head: () => ({ links: [{ rel: 'stylesheet', href: appCss }] }),
  component: SalesPage,
});
