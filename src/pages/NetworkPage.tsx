import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import AppLayout from '@/components/AppLayout';
import { Button } from '@/components/ui/button';
import { Users, UserPlus, UserMinus, Sparkles } from 'lucide-react';

interface UserItem {
  id: string;
  username: string;
  display_name: string;
  is_following: boolean;
}

type Tab = 'followers' | 'following' | 'suggestions';

export default function NetworkPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<Tab>('suggestions');
  const [users, setUsers] = useState<UserItem[]>([]);

  const fetchData = async () => {
    if (!user) return;

    if (tab === 'followers') {
      const { data } = await supabase
        .from('follows')
        .select('follower_id, profiles!follows_follower_id_fkey(id, username, display_name)')
        .eq('following_id', user.id);
      setUsers((data || []).map((f: any) => ({ ...f.profiles, is_following: false })));
    } else if (tab === 'following') {
      const { data } = await supabase
        .from('follows')
        .select('following_id, profiles!follows_following_id_fkey(id, username, display_name)')
        .eq('follower_id', user.id);
      setUsers((data || []).map((f: any) => ({ ...f.profiles, is_following: true })));
    } else {
      const { data: following } = await supabase.from('follows').select('following_id').eq('follower_id', user.id);
      const followingIds = (following || []).map((f: any) => f.following_id);
      followingIds.push(user.id);
      const { data } = await supabase.from('profiles').select('id, username, display_name').not('id', 'in', `(${followingIds.join(',')})`).limit(20);
      setUsers((data || []).map((p: any) => ({ ...p, is_following: false })));
    }
  };

  useEffect(() => { fetchData(); }, [user, tab]);

  const toggleFollow = async (targetId: string, isFollowing: boolean) => {
    if (!user) return;
    if (isFollowing) {
      await supabase.from('follows').delete().eq('follower_id', user.id).eq('following_id', targetId);
    } else {
      await supabase.from('follows').insert({ follower_id: user.id, following_id: targetId });
    }
    fetchData();
  };

  const initials = (name: string) => name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '?';

  const tabs: { key: Tab; label: string; icon: any }[] = [
    { key: 'followers', label: 'Seguidores', icon: Users },
    { key: 'following', label: 'Seguindo', icon: UserPlus },
    { key: 'suggestions', label: 'Sugestões', icon: Sparkles },
  ];

  return (
    <AppLayout>
      <h1 className="font-display text-2xl font-bold mb-1">Sua Rede</h1>
      <p className="text-sm text-muted-foreground mb-6">Gerencie suas conexões e descubra pessoas.</p>

      <div className="flex gap-2 mb-6">
        {tabs.map(t => (
          <Button
            key={t.key}
            variant={tab === t.key ? 'default' : 'outline'}
            size="sm"
            onClick={() => setTab(t.key)}
          >
            <t.icon size={14} className="mr-1" /> {t.label}
          </Button>
        ))}
      </div>

      {users.length === 0 ? (
        <p className="text-muted-foreground text-sm py-8 text-center">Nenhuma sugestão no momento.</p>
      ) : (
        <div className="grid gap-3">
          {users.map(u => (
            <div key={u.id} className="glass-card rounded-xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-sm font-bold">
                  {initials(u.display_name)}
                </div>
                <div>
                  <p className="font-medium text-sm">{u.display_name}</p>
                  <p className="text-xs text-muted-foreground">@{u.username}</p>
                </div>
              </div>
              <Button
                size="sm"
                variant={u.is_following ? 'outline' : 'default'}
                onClick={() => toggleFollow(u.id, u.is_following)}
              >
                {u.is_following ? <><UserMinus size={14} className="mr-1" /> Deixar</> : <><UserPlus size={14} className="mr-1" /> Seguir</>}
              </Button>
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
}
