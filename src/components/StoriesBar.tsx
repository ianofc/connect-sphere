import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';

interface StoryUser {
  id: string;
  username: string;
  display_name: string;
}

export default function StoriesBar() {
  const { user, profile } = useAuth();
  const [storyUsers, setStoryUsers] = useState<StoryUser[]>([]);

  useEffect(() => {
    if (!user) return;
    // Show followed users as potential story circles
    const fetchFollowing = async () => {
      const { data } = await supabase
        .from('follows')
        .select('following_id, profiles!follows_following_id_fkey(id, username, display_name)')
        .eq('follower_id', user.id)
        .limit(8);

      const users = (data || []).map((f: any) => f.profiles).filter(Boolean);
      setStoryUsers(users);
    };
    fetchFollowing();
  }, [user]);

  const initials = (name: string) =>
    name?.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase() || '?';

  return (
    <div className="flex gap-3 overflow-x-auto pb-2 mb-6 scrollbar-hide">
      {/* Create story */}
      <div className="flex flex-col items-center gap-1 shrink-0 cursor-pointer">
        <div className="w-16 h-16 rounded-full border-2 border-dashed border-primary/40 flex items-center justify-center hover:border-primary transition-colors">
          <Plus size={22} className="text-primary" />
        </div>
        <span className="text-[10px] text-muted-foreground">Seu story</span>
      </div>

      {/* User stories */}
      {storyUsers.map((u) => (
        <div key={u.id} className="flex flex-col items-center gap-1 shrink-0 cursor-pointer group">
          <div className="w-16 h-16 rounded-full p-0.5 bg-gradient-to-br from-primary via-bird-blue to-bird-green">
            <div className="w-full h-full rounded-full bg-card flex items-center justify-center text-primary font-bold text-sm group-hover:bg-primary/5 transition-colors">
              {initials(u.display_name)}
            </div>
          </div>
          <span className="text-[10px] text-muted-foreground truncate max-w-[64px]">
            {u.display_name.split(' ')[0]}
          </span>
        </div>
      ))}

      {/* Placeholder circles when no following */}
      {storyUsers.length === 0 &&
        Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex flex-col items-center gap-1 shrink-0">
            <div className="w-16 h-16 rounded-full bg-muted animate-pulse" />
            <span className="text-[10px] text-muted-foreground">...</span>
          </div>
        ))}
    </div>
  );
}
