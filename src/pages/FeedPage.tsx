import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import AppLayout from '@/components/AppLayout';
import StoriesBar from '@/components/StoriesBar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Heart, MessageCircle, MoreHorizontal } from 'lucide-react';
import { toast } from 'sonner';

interface Post {
  id: string;
  content: string;
  created_at: string;
  user_id: string;
  profiles: {
    username: string;
    display_name: string;
    avatar_url: string | null;
  };
  likes_count: number;
  comments_count: number;
  user_has_liked: boolean;
}

export default function FeedPage() {
  const { user, profile } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [newPost, setNewPost] = useState('');
  const [posting, setPosting] = useState(false);
  const [loadingPosts, setLoadingPosts] = useState(true);

  const fetchPosts = async () => {
    const { data, error } = await supabase
      .from('posts')
      .select(`
        id, content, created_at, user_id,
        profiles!posts_user_id_fkey(username, display_name, avatar_url)
      `)
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) {
      console.error(error);
      setLoadingPosts(false);
      return;
    }

    // Get likes and comments counts
    const postIds = data.map((p: any) => p.id);
    
    const [likesRes, commentsRes, userLikesRes] = await Promise.all([
      supabase.from('post_likes').select('post_id').in('post_id', postIds),
      supabase.from('comments').select('post_id').in('post_id', postIds),
      user ? supabase.from('post_likes').select('post_id').in('post_id', postIds).eq('user_id', user.id) : Promise.resolve({ data: [] }),
    ]);

    const likesMap: Record<string, number> = {};
    const commentsMap: Record<string, number> = {};
    const userLikedSet = new Set<string>();

    (likesRes.data || []).forEach((l: any) => { likesMap[l.post_id] = (likesMap[l.post_id] || 0) + 1; });
    (commentsRes.data || []).forEach((c: any) => { commentsMap[c.post_id] = (commentsMap[c.post_id] || 0) + 1; });
    (userLikesRes.data || []).forEach((l: any) => userLikedSet.add(l.post_id));

    const enriched = data.map((p: any) => ({
      ...p,
      profiles: p.profiles,
      likes_count: likesMap[p.id] || 0,
      comments_count: commentsMap[p.id] || 0,
      user_has_liked: userLikedSet.has(p.id),
    }));

    setPosts(enriched);
    setLoadingPosts(false);
  };

  useEffect(() => { fetchPosts(); }, [user]);

  const handlePost = async () => {
    if (!newPost.trim() || !user) return;
    setPosting(true);
    const { error } = await supabase.from('posts').insert({ content: newPost.trim(), user_id: user.id });
    if (error) {
      toast.error('Erro ao publicar');
    } else {
      setNewPost('');
      await fetchPosts();
    }
    setPosting(false);
  };

  const handleLike = async (postId: string, hasLiked: boolean) => {
    if (!user) return;
    if (hasLiked) {
      await supabase.from('post_likes').delete().eq('post_id', postId).eq('user_id', user.id);
    } else {
      await supabase.from('post_likes').insert({ post_id: postId, user_id: user.id });
    }
    fetchPosts();
  };

  const handleDelete = async (postId: string) => {
    await supabase.from('posts').delete().eq('id', postId);
    fetchPosts();
  };

  const timeAgo = (date: string) => {
    const diff = Date.now() - new Date(date).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `há ${mins}m`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `há ${hours}h`;
    return `há ${Math.floor(hours / 24)}d`;
  };

  const initials = (name: string) => name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '?';

  return (
    <AppLayout>
      {/* Stories */}
      <StoriesBar />

      {/* Post composer */}
      <div className="glass-card rounded-2xl p-4 mb-6">
        <div className="flex gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-sm shrink-0">
            {profile ? initials(profile.display_name) : '?'}
          </div>
          <div className="flex-1">
            <Textarea
              placeholder="No que você está pensando?"
              value={newPost}
              onChange={(e) => setNewPost(e.target.value)}
              className="border-0 bg-transparent resize-none focus-visible:ring-0 p-0 min-h-[60px]"
            />
            <div className="flex justify-end mt-2">
              <Button onClick={handlePost} disabled={!newPost.trim() || posting} size="sm">
                Publicar
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Posts */}
      {loadingPosts ? (
        <div className="text-center text-muted-foreground py-12">Carregando...</div>
      ) : posts.length === 0 ? (
        <div className="text-center text-muted-foreground py-12">Nenhuma publicação ainda. Seja o primeiro!</div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <div key={post.id} className="glass-card rounded-2xl p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-sm">
                    {initials(post.profiles?.display_name || '')}
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{post.profiles?.display_name}</p>
                    <p className="text-xs text-muted-foreground">@{post.profiles?.username} · {timeAgo(post.created_at)}</p>
                  </div>
                </div>
                {post.user_id === user?.id && (
                  <button onClick={() => handleDelete(post.id)} className="text-muted-foreground hover:text-destructive">
                    <MoreHorizontal size={18} />
                  </button>
                )}
              </div>

              <p className="text-sm leading-relaxed mb-4 italic text-center px-4">"{post.content}"</p>

              <div className="flex items-center gap-4 text-muted-foreground text-sm">
                <button
                  onClick={() => handleLike(post.id, post.user_has_liked)}
                  className={`flex items-center gap-1 transition-colors ${post.user_has_liked ? 'text-destructive' : 'hover:text-destructive'}`}
                >
                  <Heart size={16} fill={post.user_has_liked ? 'currentColor' : 'none'} />
                  {post.likes_count}
                </button>
                <span className="flex items-center gap-1">
                  <MessageCircle size={16} />
                  {post.comments_count}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
}
