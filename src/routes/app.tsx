import { createFileRoute } from '@tanstack/react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import seuRitmoCss from '../seu-ritmo/theme.css?url';
import { App } from '../seu-ritmo/App';
import { definirContaReal } from '../seu-ritmo/areas/conta-real';

// Aplicativo Seu Ritmo (v217): o protótipo aprovado, ligado à conta real.
// Só roda no navegador (o app lê tela, armazenamento local e relógio do aparelho).
export const Route = createFileRoute('/app')({
  ssr: false,
  head: () => ({
    meta: [{ title: 'Seu Ritmo' }, { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' }],
    links: [{ rel: 'stylesheet', href: seuRitmoCss }],
  }),
  component: SeuRitmoPagina,
});

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false, staleTime: Infinity } },
});

function SeuRitmoPagina() {
  const [etapa, setEtapa] = useState<'conferindo' | 'pronto' | 'erro'>('conferindo');

  useEffect(() => {
    let vivo = true;
    fetch('/api/auth', { credentials: 'same-origin' })
      .then(async (r) => {
        const d = await r.json().catch(() => ({}));
        if (!vivo) return;
        if (!d?.user) {
          window.location.href = '/login';
          return;
        }
        const u = d.user;
        definirContaReal({
          userId: u.id ?? null,
          nome: u.name || '',
          email: u.email || '',
          temCompleto: Boolean(u.access?.hasAccess),
          situacao: u.access?.effectiveStatus || 'desconhecida',
          diasRestantes: Number(u.access?.daysLeft || 0),
          admin: u.role === 'admin',
          codigoIndicacao: u.referralCode || '',
        });
        setEtapa('pronto');
        // notificações de verdade: se a pessoa já deu permissão e não desligou, o aparelho fica inscrito
        import('../lib/push-client.js').then((m) => m.autoEnablePush()).catch(() => {});
      })
      .catch(() => vivo && setEtapa('erro'));
    return () => {
      vivo = false;
    };
  }, []);

  if (etapa === 'erro') {
    return (
      <div style={{ minHeight: '100vh', background: '#0b1016', color: '#eef3f8', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, fontFamily: 'system-ui, sans-serif', textAlign: 'center' }}>
        <div>
          <p style={{ fontSize: 17, fontWeight: 800 }}>Sem conexão agora.</p>
          <button type="button" onClick={() => location.reload()} style={{ marginTop: 16, minHeight: 44, padding: '10px 22px', borderRadius: 999, background: '#00c9a7', color: '#0b1016', fontWeight: 800, border: 0 }}>
            Tentar de novo
          </button>
        </div>
      </div>
    );
  }
  if (etapa === 'conferindo') {
    return <div style={{ minHeight: '100vh', background: '#0b1016' }} aria-busy="true" />;
  }
  return (
    <QueryClientProvider client={queryClient}>
      <div className="seu-ritmo-raiz">
        <App />
      </div>
    </QueryClientProvider>
  );
}
