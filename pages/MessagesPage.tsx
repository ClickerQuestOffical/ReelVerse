import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '../lib/supabase';
import { useStore } from '../lib/store';
import { Avatar } from '../components/ui/Avatar';
import { Spinner } from '../components/ui/Spinner';
import type { Conversation, Message } from '../types';
import { HiArrowLeft, HiPaperAirplane } from 'react-icons/hi';

export default function MessagesPage() {
  const user = useStore((s) => s.user);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConv, setSelectedConv] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) fetchConversations();
  }, [user]);

  useEffect(() => {
    if (selectedConv) {
      fetchMessages(selectedConv);
    }
  }, [selectedConv]);

  const fetchConversations = async () => {
    const { data: participantData } = await supabase
      .from('conversation_participants')
      .select('conversation_id')
      .eq('profile_id', user!.id);

    if (!participantData?.length) {
      setLoading(false);
      return;
    }

    const convIds = participantData.map((p) => p.conversation_id);

    const { data: convData } = await supabase
      .from('conversations')
      .select('*')
      .in('id', convIds)
      .order('created_at', { ascending: false });

    if (convData) {
      const enriched = await Promise.all(
        convData.map(async (conv) => {
          const { data: participants } = await supabase
            .from('conversation_participants')
            .select('profile:profiles(*)')
            .neq('profile_id', user!.id)
            .eq('conversation_id', conv.id);

          const { data: lastMsg } = await supabase
            .from('messages')
            .select('*')
            .eq('conversation_id', conv.id)
            .order('created_at', { ascending: false })
            .limit(1);

          return {
            ...conv,
            participants: (participants?.map((p: any) => p.profile) || []) as any[],
            last_message: lastMsg?.[0] || null,
          } as Conversation;
        })
      );
      setConversations(enriched);
    }
    setLoading(false);
  };

  const fetchMessages = async (convId: string) => {
    const { data } = await supabase
      .from('messages')
      .select('*, sender:profiles(*)')
      .eq('conversation_id', convId)
      .order('created_at', { ascending: true });
    if (data) setMessages(data as unknown as Message[]);
  };

  const sendMessage = async () => {
    if (!content.trim() || !selectedConv || !user) return;
    const { error } = await supabase.from('messages').insert({
      conversation_id: selectedConv,
      sender_id: user.id,
      content: content.trim(),
    });
    if (!error) {
      setContent('');
      fetchMessages(selectedConv);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-4rem)]">
      <div className={`w-full md:w-80 border-r border-gray-800 ${selectedConv ? 'hidden md:block' : ''}`}>
        <div className="p-4 border-b border-gray-800">
          <h1 className="text-xl font-bold">Messages</h1>
        </div>
        <div className="overflow-y-auto h-full">
          {conversations.length === 0 ? (
            <p className="text-gray-500 text-center py-12 text-sm">No conversations yet</p>
          ) : (
            conversations.map((conv) => (
              <motion.div
                key={conv.id}
                whileHover={{ backgroundColor: 'rgba(255,255,255,0.05)' }}
                onClick={() => setSelectedConv(conv.id)}
                className={`flex items-center gap-3 p-4 cursor-pointer ${
                  selectedConv === conv.id ? 'bg-gray-900' : ''
                }`}
              >
                <Avatar
                  url={conv.participants?.[0]?.avatar_url}
                  username={conv.participants?.[0]?.username}
                  size="md"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">
                    {conv.participants?.[0]?.display_name || 'User'}
                  </p>
                  {conv.last_message && (
                    <p className="text-xs text-gray-500 truncate">{conv.last_message.content}</p>
                  )}
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>

      <div className={`flex-1 flex flex-col ${!selectedConv ? 'hidden md:flex' : ''}`}>
        {selectedConv ? (
          <>
            <div className="p-4 border-b border-gray-800 flex items-center gap-3">
              <button onClick={() => setSelectedConv(null)} className="md:hidden">
                <HiArrowLeft className="w-5 h-5" />
              </button>
              <h2 className="font-semibold">
                {conversations.find((c) => c.id === selectedConv)?.participants?.[0]?.display_name || 'Chat'}
              </h2>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.sender_id === user?.id ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[70%] p-3 rounded-2xl text-sm ${
                      msg.sender_id === user?.id
                        ? 'bg-purple-600 rounded-br-md'
                        : 'bg-gray-800 rounded-bl-md'
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 border-t border-gray-800 flex gap-2">
              <input
                type="text"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                placeholder="Type a message..."
                className="flex-1 bg-gray-800 rounded-full px-4 py-2 text-sm focus:outline-none"
              />
              <button
                onClick={sendMessage}
                className="p-2 bg-purple-600 rounded-full text-white"
              >
                <HiPaperAirplane className="w-5 h-5" />
              </button>
            </div>
          </>
        ) : (
          <div className="flex items-center justify-center h-full text-gray-500">
            <p>Select a conversation</p>
          </div>
        )}
      </div>
    </div>
  );
}
