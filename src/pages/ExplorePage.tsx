import AppLayout from '@/components/AppLayout';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';

export default function ExplorePage() {
  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto">
        <div className="glass-card rounded-full px-4 py-2 flex items-center gap-2 mb-6">
          <Search size={18} className="text-muted-foreground" />
          <Input placeholder="Pesquisar..." className="border-0 bg-transparent focus-visible:ring-0" />
        </div>
        <div className="text-center text-muted-foreground py-20">
          Explore conteúdos em breve.
        </div>
      </div>
    </AppLayout>
  );
}
