import { NavLink, useLocation } from 'react-router-dom';
import { Home, Newspaper, Link2, MessageCircle, Users, Layers, Settings, LogOut } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

const navItems = [
  { to: '/', icon: Home, label: 'Feed' },
  { to: '/news', icon: Newspaper, label: 'Mercúrio' },
  { to: '/explore', icon: Link2, label: 'Explorar' },
  { to: '/chat', icon: MessageCircle, label: 'Chat' },
  { to: '/communities', icon: Users, label: 'Comunidades' },
  { to: '/network', icon: Layers, label: 'Rede' },
  { to: '/settings', icon: Settings, label: 'Configurações' },
];

export default function AppSidebar() {
  const location = useLocation();
  const { profile, signOut } = useAuth();

  const initials = profile?.display_name
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || '?';

  return (
    <nav className="fixed left-4 top-1/2 -translate-y-1/2 z-50 sidebar-glass rounded-3xl py-4 px-2 flex flex-col items-center gap-1">
      <NavLink
        to="/profile"
        className="w-11 h-11 rounded-full bg-accent flex items-center justify-center text-accent-foreground font-bold text-sm mb-2 ring-2 ring-accent/50 hover:ring-accent transition-all"
      >
        {initials}
      </NavLink>

      {navItems.map(({ to, icon: Icon, label }) => {
        const isActive = location.pathname === to;
        return (
          <NavLink
            key={to}
            to={to}
            title={label}
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
              isActive
                ? 'bg-primary text-primary-foreground shadow-md'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            }`}
          >
            <Icon size={20} />
          </NavLink>
        );
      })}

      <div className="mt-2 border-t border-border pt-2">
        <button
          onClick={signOut}
          title="Sair"
          className="w-10 h-10 rounded-xl flex items-center justify-center text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all"
        >
          <LogOut size={20} />
        </button>
      </div>
    </nav>
  );
}
