import AppLayout from '@/components/AppLayout';

export default function NewsPage() {
  return (
    <AppLayout>
      <div className="glass-card rounded-xl p-4 mb-4">
        <p className="text-xs font-semibold text-primary uppercase tracking-wider">Mercúrio • Bird</p>
      </div>

      <div className="glass-card rounded-2xl p-6 mb-6">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">PORTAL DE NOTÍCIAS MERCÚRIO</p>
        <h1 className="font-display text-3xl font-bold text-primary mb-2">Mercúrio</h1>
        <div className="flex gap-2 flex-wrap mb-6">
          {['Últimas', 'Jornalismo', 'Esportes', 'Entretenimento', 'Top Mercúrio'].map(tag => (
            <span key={tag} className="px-3 py-1 rounded-full border border-border text-xs font-medium">{tag}</span>
          ))}
        </div>
      </div>

      <div className="glass-card rounded-2xl p-6 mb-6">
        <p className="text-xs font-bold text-destructive uppercase tracking-wider mb-2">DESTAQUE MERCÚRIO</p>
        <h2 className="font-display text-xl font-bold mb-2">Panorama estratégico do dia no ecossistema BIRD</h2>
        <p className="text-sm text-muted-foreground">Acompanhe a cobertura integral do Mercúrio com análise própria e contexto social em tempo real.</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {['Jornalismo', 'Esportes', 'Entretenimento'].map(cat => (
          <div key={cat} className="glass-card rounded-xl p-4">
            <p className={`font-bold text-sm ${cat === 'Jornalismo' ? 'text-destructive' : cat === 'Esportes' ? 'text-bird-blue' : 'text-bird-orange'}`}>{cat}</p>
          </div>
        ))}
      </div>
    </AppLayout>
  );
}
