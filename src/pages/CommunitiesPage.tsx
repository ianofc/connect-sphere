import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import AppLayout from '@/components/AppLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Plus, MessageCircle } from 'lucide-react';
import { toast } from 'sonner';

interface Community {
  id: string;
  name: string;
  description: string | null;
  created_by: string;
  members_count: number;
  is_member: boolean;
}

export default function CommunitiesPage() {
  const { user } = useAuth();
  const [communities, setCommunities] = useState<Community[]>([]);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const fetchCommunities = async () => {
    const { data } = await supabase.from('communities').select('*');
    if (!data) return;

    const enriched = await Promise.all(data.map(async (c: any) => {
      const { count } = await supabase.from('community_members').select('id', { count: 'exact' }).eq('community_id', c.id);
      let isMember = false;
      if (user) {
        const { data: m } = await supabase.from('community_members').select('id').eq('community_id', c.id).eq('user_id', user.id).single();
        isMember = !!m;
      }
      return { ...c, members_count: count || 0, is_member: isMember };
    }));
    setCommunities(enriched);
  };

  useEffect(() => { fetchCommunities(); }, [user]);

  const handleCreate = async () => {
    if (!name.trim() || !user) return;
    const { data, error } = await supabase.from('communities').insert({ name: name.trim(), description: description.trim() || null, created_by: user.id }).select().single();
    if (error) { toast.error('Erro ao criar comunidade'); return; }
    await supabase.from('community_members').insert({ community_id: data.id, user_id: user.id });
    setName(''); setDescription(''); setCreating(false);
    fetchCommunities();
    toast.success('Comunidade criada!');
  };

  const toggleMembership = async (communityId: string, isMember: boolean) => {
    if (!user) return;
    if (isMember) {
      await supabase.from('community_members').delete().eq('community_id', communityId).eq('user_id', user.id);
    } else {
      await supabase.from('community_members').insert({ community_id: communityId, user_id: user.id });
    }
    fetchCommunities();
  };

  return (
    <AppLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold">Comunidades</h1>
          <p className="text-sm text-muted-foreground">Conecte-se com pessoas que amam o que você ama.</p>
        </div>
        <Button onClick={() => setCreating(!creating)} size="sm"><Plus size={16} className="mr-1" /> Criar Grupo</Button>
      </div>

      {creating && (
        <div className="glass-card rounded-2xl p-5 mb-6 space-y-3">
          <Input placeholder="Nome do grupo" value={name} onChange={(e) => setName(e.target.value)} />
          <Textarea placeholder="Descrição" value={description} onChange={(e) => setDescription(e.target.value)} />
          <div className="flex gap-2">
            <Button onClick={handleCreate} size="sm">Criar</Button>
            <Button variant="outline" onClick={() => setCreating(false)} size="sm">Cancelar</Button>
          </div>
        </div>
      )}

      <div className="mb-8">
        <h2 className="font-semibold mb-3">≡ Seus Grupos</h2>
        {communities.filter(c => c.is_member).length === 0 ? (
          <div className="border-2 border-dashed border-border rounded-2xl p-8 text-center">
            <MessageCircle size={32} className="mx-auto mb-2 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Você não participa de nenhum grupo.</p>
            <p className="text-xs text-muted-foreground">Crie um novo ou explore as sugestões abaixo.</p>
          </div>
        ) : (
          <div className="grid gap-3">
            {communities.filter(c => c.is_member).map(c => (
              <div key={c.id} className="glass-card rounded-xl p-4 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-sm">{c.name}</p>
                  <p className="text-xs text-muted-foreground">{c.members_count} membros</p>
                </div>
                <Button size="sm" variant="outline" onClick={() => toggleMembership(c.id, true)}>Sair</Button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <h2 className="font-semibold mb-3">✦ Sugestões para você</h2>
        {communities.filter(c => !c.is_member).length === 0 ? (
          <p className="text-sm text-muted-foreground italic">Nenhuma sugestão no momento.</p>
        ) : (
          <div className="grid gap-3">
            {communities.filter(c => !c.is_member).map(c => (
              <div key={c.id} className="glass-card rounded-xl p-4 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-sm">{c.name}</p>
                  {c.description && <p className="text-xs text-muted-foreground">{c.description}</p>}
                </div>
                <Button size="sm" onClick={() => toggleMembership(c.id, false)}>Entrar</Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
