import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import AppLayout from '@/components/AppLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Settings, MessageCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function ProfilePage() {
  const { user, profile, refreshProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [bio, setBio] = useState(profile?.bio || '');
  const [displayName, setDisplayName] = useState(profile?.display_name || '');
  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [postsCount, setPostsCount] = useState(0);

  useEffect(() => {
    if (!user) return;
    setBio(profile?.bio || '');
    setDisplayName(profile?.display_name || '');

    Promise.all([
      supabase.from('follows').select('id', { count: 'exact' }).eq('following_id', user.id),
      supabase.from('follows').select('id', { count: 'exact' }).eq('follower_id', user.id),
      supabase.from('posts').select('id', { count: 'exact' }).eq('user_id', user.id),
    ]).then(([followers, following, posts]) => {
      setFollowersCount(followers.count || 0);
      setFollowingCount(following.count || 0);
      setPostsCount(posts.count || 0);
    });
  }, [user, profile]);

  const handleSave = async () => {
    if (!user) return;
    const { error } = await supabase.from('profiles').update({ display_name: displayName, bio }).eq('id', user.id);
    if (error) toast.error('Erro ao salvar');
    else {
      toast.success('Perfil atualizado!');
      await refreshProfile();
      setEditing(false);
    }
  };

  const initials = profile?.display_name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '?';

  return (
    <AppLayout>
      {/* Cover */}
      <div className="h-48 rounded-t-2xl bg-gradient-to-r from-primary via-bird-blue to-bird-green relative" />

      {/* Profile info */}
      <div className="glass-card rounded-b-2xl px-6 pb-6 -mt-1 relative">
        <div className="flex items-end gap-4 -mt-12 mb-4">
          <div className="w-24 h-24 rounded-full bg-accent border-4 border-card flex items-center justify-center text-accent-foreground font-display font-bold text-2xl shadow-lg">
            {initials}
          </div>
          <div className="flex-1 pt-14">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="font-display text-xl font-bold">{profile?.display_name}</h1>
                <p className="text-sm text-muted-foreground">@{profile?.username}</p>
              </div>
              <div className="flex gap-2">
                <Button size="sm" onClick={() => editing ? handleSave() : setEditing(true)}>
                  {editing ? 'Salvar' : 'Editar Perfil'}
                </Button>
                <Button size="icon" variant="outline" className="h-9 w-9"><Settings size={16} /></Button>
                <Button size="icon" variant="outline" className="h-9 w-9"><MessageCircle size={16} /></Button>
              </div>
            </div>
          </div>
        </div>

        {editing ? (
          <div className="space-y-3 mb-4">
            <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Nome" />
            <Textarea value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Bio" />
          </div>
        ) : (
          profile?.bio && <p className="text-sm text-muted-foreground mb-4">{profile.bio}</p>
        )}

        <div className="flex gap-6 text-sm">
          <div><span className="font-bold">{followersCount}</span> <span className="text-muted-foreground">seguidores</span></div>
          <div><span className="font-bold">{followingCount}</span> <span className="text-muted-foreground">seguindo</span></div>
          <div><span className="font-bold">{postsCount}</span> <span className="text-muted-foreground">publicações</span></div>
        </div>
      </div>
    </AppLayout>
  );
}
