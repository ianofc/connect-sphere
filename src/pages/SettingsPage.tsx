import AppLayout from '@/components/AppLayout';
import { Settings, ChevronRight } from 'lucide-react';

const settingsItems = ['Conta', 'Privacidade', 'Notificações', 'Aparência', 'Sobre'];

export default function SettingsPage() {
  return (
    <AppLayout>
      <h1 className="font-display text-2xl font-bold mb-1">Configurações</h1>
      <p className="text-sm text-muted-foreground mb-6">Gerencie suas preferências.</p>

      <div className="space-y-2">
        {settingsItems.map((item) => (
          <div key={item} className="glass-card rounded-xl p-4 flex items-center justify-between cursor-pointer hover:bg-muted/50 transition-colors">
            <span className="font-medium text-sm">{item}</span>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Settings size={16} />
              <ChevronRight size={16} />
            </div>
          </div>
        ))}
      </div>
    </AppLayout>
  );
}
