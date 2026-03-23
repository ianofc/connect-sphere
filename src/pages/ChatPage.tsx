import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import AppLayout from '@/components/AppLayout';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Send } from 'lucide-react';

interface Conversation {
  id: string;
  other_user: { id: string; display_name: string; username: string };
  last_message: string;
  updated_at: string;
}

interface Message {
  id: string;
  content: string;
  sender_id: string;
  created_at: string;
}

export default function ChatPage() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConv, setSelectedConv] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMsg, setNewMsg] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!user) return;
    fetchConversations();
  }, [user]);

  const fetchConversations = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('conversations')
      .select(`
        id, updated_at,
        conversation_participants!inner(user_id, profiles(id, display_name, username))
      `)
      .order('updated_at', { ascending: false });

    if (!data) return;

    const convs = data.map((c: any) => {
      const other = c.conversation_participants.find((p: any) => p.user_id !== user.id);
      return {
        id: c.id,
        other_user: other?.profiles || { id: '', display_name: 'Desconhecido', username: '' },
        last_message: '',
        updated_at: c.updated_at,
      };
    });
    setConversations(convs);
  };

  useEffect(() => {
    if (!selectedConv) return;
    const fetchMessages = async () => {
      const { data } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', selectedConv)
        .order('created_at', { ascending: true });
      setMessages(data || []);
    };
    fetchMessages();

    const channel = supabase
      .channel(`messages:${selectedConv}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `conversation_id=eq.${selectedConv}` },
        (payload) => setMessages((prev) => [...prev, payload.new as Message])
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [selectedConv]);

  const sendMessage = async () => {
    if (!newMsg.trim() || !selectedConv || !user) return;
    await supabase.from('messages').insert({ conversation_id: selectedConv, sender_id: user.id, content: newMsg.trim() });
    setNewMsg('');
  };

  const initials = (name: string) => name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '?';

  return (
    <AppLayout>
      <div className="glass-card rounded-2xl overflow-hidden flex h-[calc(100vh-6rem)]">
        {/* Left panel */}
        <div className="w-80 border-r border-border flex flex-col">
          <div className="p-4 border-b border-border">
            <h2 className="font-display font-bold text-lg mb-3">Gorjeio</h2>
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Buscar" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto">
            {conversations.length === 0 ? (
              <p className="text-sm text-primary p-4">Nenhuma conversa encontrada.</p>
            ) : (
              conversations.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setSelectedConv(c.id)}
                  className={`w-full p-3 flex items-center gap-3 text-left hover:bg-muted/50 transition-colors ${selectedConv === c.id ? 'bg-muted' : ''}`}
                >
                  <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-sm font-bold shrink-0">
                    {initials(c.other_user.display_name)}
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-sm truncate">{c.other_user.display_name}</p>
                    <p className="text-xs text-muted-foreground truncate">@{c.other_user.username}</p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Right panel */}
        <div className="flex-1 flex flex-col bg-foreground/5">
          {!selectedConv ? (
            <div className="flex-1 flex items-center justify-center text-muted-foreground">
              Selecione um chat.
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.map((m) => (
                  <div key={m.id} className={`flex ${m.sender_id === user?.id ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[70%] px-4 py-2 rounded-2xl text-sm ${m.sender_id === user?.id ? 'bg-primary text-primary-foreground' : 'bg-card'}`}>
                      {m.content}
                    </div>
                  </div>
                ))}
              </div>
              <div className="p-4 border-t border-border flex gap-2">
                <Input
                  value={newMsg}
                  onChange={(e) => setNewMsg(e.target.value)}
                  placeholder="Mensagem..."
                  onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                />
                <Button size="icon" onClick={sendMessage}><Send size={16} /></Button>
              </div>
            </>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
