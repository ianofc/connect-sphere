import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import AppLayout from '@/components/AppLayout';
import PhotoGallery from '@/components/PhotoGallery';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Settings, MessageCircle, MapPin, Briefcase, Link as LinkIcon, GraduationCap, Heart } from 'lucide-react';
import { toast } from 'sonner';

export default function ProfilePage() {
  const { user, profile, refreshProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [bio, setBio] = useState(profile?.bio || '');
  const [displayName, setDisplayName] = useState(profile?.display_name || '');
  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [postsCount, setPostsCount] = useState(0);
  const [activeTab, setActiveTab] = useState<'posts' | 'media' | 'likes'>('posts');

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

  const tabs = [
    { key: 'posts' as const, label: 'Publicações', icon: '✏️' },
    { key: 'media' as const, label: 'Mídia', icon: '📷' },
    { key: 'likes' as const, label: 'Curtidas', icon: '❤️' },
  ];

  return (
    <AppLayout showRightSidebar={false}>
      {/* Cover */}
      <div className="h-48 rounded-t-2xl bg-gradient-to-r from-primary via-bird-blue to-bird-green relative">
        {editing && (
          <div className="absolute top-3 right-3 flex gap-2">
            <Button size="sm" variant="secondary" className="text-xs">
              ALTERAR CAPA
            </Button>
          </div>
        )}
      </div>

      {/* Profile info */}
      <div className="glass-card rounded-b-2xl px-6 pb-6 -mt-1 relative">
        <div className="flex items-end gap-4 -mt-12 mb-4">
          <div className="w-24 h-24 rounded-full bg-accent border-4 border-card flex items-center justify-center text-accent-foreground font-display font-bold text-2xl shadow-lg ring-2 ring-accent/30">
            {initials}
          </div>
          <div className="flex-1 pt-14">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="font-display text-xl font-bold">{profile?.display_name}</h1>
                <p className="text-sm text-muted-foreground">@{profile?.username}</p>
              </div>
              <div className="flex gap-2">
                <Button size="sm" onClick={() => editing ? handleSave() : setEditing(true)} className="bg-primary">
                  {editing ? 'Salvar' : '✏️ Editar Perfil'}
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

        {/* Stats */}
        <div className="flex gap-6 text-sm border-t border-border pt-4">
          <div className="text-center">
            <span className="font-bold text-lg">{followersCount}</span>
            <br />
            <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Seguidores</span>
          </div>
          <div className="border-l border-border" />
          <div className="text-center">
            <span className="font-bold text-lg">{followingCount}</span>
            <br />
            <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Seguindo</span>
          </div>
          <div className="border-l border-border" />
          <div className="text-center">
            <span className="font-bold text-lg">{postsCount}</span>
            <br />
            <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Posts</span>
          </div>
        </div>
      </div>

      {/* Content area */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
        {/* Left column - About & Gallery */}
        <div className="space-y-4">
          {/* About */}
          <div className="glass-card rounded-2xl p-5">
            <h3 className="font-display font-bold mb-3 flex items-center gap-1.5">
              ℹ️ Sobre
            </h3>
            <div className="space-y-2 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Briefcase size={14} />
                <span>IO LIFE</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin size={14} />
                <span>Brasil</span>
              </div>
            </div>
          </div>

          {/* Gallery */}
          <div className="glass-card rounded-2xl p-5">
            {user && <PhotoGallery userId={user.id} isOwner={true} />}
          </div>
        </div>

        {/* Right column - Tabs */}
        <div className="md:col-span-2">
          <div className="glass-card rounded-2xl overflow-hidden">
            <div className="flex border-b border-border">
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex-1 py-3 text-sm font-medium transition-colors ${
                    activeTab === tab.key
                      ? 'text-primary border-b-2 border-primary'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {tab.icon} {tab.label}
                </button>
              ))}
            </div>
            <div className="p-5">
              <p className="text-center text-muted-foreground text-sm py-8">
                {activeTab === 'posts' && 'Suas publicações aparecerão aqui.'}
                {activeTab === 'media' && 'Suas mídias aparecerão aqui.'}
                {activeTab === 'likes' && 'Suas curtidas aparecerão aqui.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
