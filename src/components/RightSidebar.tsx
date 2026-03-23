import { useState, useEffect } from 'react';
import { Crown, Sparkles, RefreshCw, Shield, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';

interface SuggestedUser {
  id: string;
  username: string;
  display_name: string;
}

const trendingTopics = [
  '#NioCortex2026',
  '#SuaEvolucao',
  '#BirdOS',
  '#LifeSystem',
];

export default function RightSidebar() {
  const { user } = useAuth();
  const [suggestions, setSuggestions] = useState<SuggestedUser[]>([]);
  const [followingIds, setFollowingIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!user) return;
    const fetchSuggestions = async () => {
      const { data: following } = await supabase
        .from('follows')
        .select('following_id')
        .eq('follower_id', user.id);

      const followedIds = new Set((following || []).map((f: any) => f.following_id));
      followedIds.add(user.id);
      setFollowingIds(followedIds);

      const { data: users } = await supabase
        .from('profiles')
        .select('id, username, display_name')
        .not('id', 'in', `(${Array.from(followedIds).join(',')})`)
        .limit(4);

      setSuggestions(users || []);
    };
    fetchSuggestions();
  }, [user]);

  const handleFollow = async (userId: string) => {
    if (!user) return;
    await supabase.from('follows').insert({ follower_id: user.id, following_id: userId });
    setFollowingIds((prev) => new Set([...prev, userId]));
    setSuggestions((prev) => prev.filter((u) => u.id !== userId));
  };

  const initials = (name: string) =>
    name?.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase() || '?';

  return (
    <aside className="w-72 shrink-0 space-y-4 hidden lg:block">
      {/* Bird Premium */}
      <div className="glass-card rounded-2xl p-5 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-accent/10" />
        <div className="relative">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-display font-bold text-primary flex items-center gap-1.5">
              <Crown size={18} className="text-accent" />
              Bird Premium
            </h3>
            <span className="text-[10px] font-bold bg-accent text-accent-foreground px-2 py-0.5 rounded-full">
              ASSINE
            </span>
          </div>
          <p className="text-xs text-muted-foreground mb-3">
            Desbloqueie o selo ⭐, uploads 4K e o poder do ZIOS AI.
          </p>
          <Button size="sm" className="w-full bg-foreground text-background hover:bg-foreground/90">
            Obter Premium
          </Button>
        </div>
      </div>

      {/* IRIS Trends */}
      <div className="glass-card rounded-2xl p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-display font-bold flex items-center gap-1.5">
            <Sparkles size={16} className="text-primary" />
            IRIS Trends
          </h3>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <span className="font-medium">MERCÚRIO</span>
            <RefreshCw size={12} />
          </div>
        </div>
        <div className="space-y-2">
          {trendingTopics.map((topic) => (
            <p key={topic} className="text-sm font-semibold hover:text-primary cursor-pointer transition-colors">
              {topic}
            </p>
          ))}
        </div>
        <button className="text-xs text-primary font-semibold mt-3 hover:underline">
          PERGUNTAR AO CONSCIOS
        </button>
      </div>

      {/* Sugestões */}
      <div className="glass-card rounded-2xl p-5">
        <h3 className="font-display font-bold flex items-center gap-1.5 mb-3">
          <Sparkles size={16} className="text-primary" />
          Para você
        </h3>
        <div className="space-y-3">
          {suggestions.map((u) => (
            <div key={u.id} className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-bold shrink-0">
                {initials(u.display_name)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate">{u.display_name}</p>
                <p className="text-xs text-muted-foreground truncate">@{u.username}</p>
              </div>
              <Button
                size="sm"
                variant="outline"
                className="h-7 text-xs px-3"
                onClick={() => handleFollow(u.id)}
              >
                Seguir
              </Button>
            </div>
          ))}
          {suggestions.length === 0 && (
            <p className="text-xs text-muted-foreground">Nenhuma sugestão no momento.</p>
          )}
        </div>
      </div>

      {/* Privacidade */}
      <div className="glass-card rounded-2xl p-4">
        <div className="flex items-center gap-2 mb-1">
          <Shield size={16} className="text-bird-green" />
          <span className="text-sm font-semibold">Privacidade Blindada</span>
          <span className="text-bird-green text-xs">✓</span>
        </div>
        <p className="text-xs text-muted-foreground">
          Protegido pelo <span className="text-primary font-semibold">Heimdall</span>. Seus dados são 100% criptografados.
        </p>
      </div>

      <div className="text-center text-[10px] text-muted-foreground space-x-2">
        <span>Privacidade</span>
        <span>Termos</span>
        <span>Cookies</span>
        <br />
        <span>© 2026 Bird Inc.</span>
      </div>
    </aside>
  );
}
