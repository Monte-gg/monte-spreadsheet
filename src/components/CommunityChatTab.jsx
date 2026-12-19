import React, { useState, useEffect, useRef } from 'react';
import {
  MessageSquare,
  Send,
  Trash2,
  LogIn,
  Users,
  Info,
} from 'lucide-react';
import BackButton from './BackButton';
import UserAvatar from './UserAvatar';
import {
  fetchChatMessages,
  sendChatMessage,
  deleteChatMessage,
  subscribeToChatRealtime,
} from '../lib/dataService';

const MAX_CHARS = 500;

function formatChatTime(iso) {
  if (!iso) return '';
  try {
    const date = new Date(iso);
    const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
    if (diffSec < 45) return 'Just now';
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
    return date.toLocaleTimeString(undefined, {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export default function CommunityChatTab({
  profile,
  isGuest,
  onOpenAuth,
  onNotify,
  onBack,
  backLabel,
}) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);
  const [onlineMembers, setOnlineMembers] = useState([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);

  const bottomRef = useRef(null);

  // Load initial messages & subscribe to Realtime INSERT/DELETE + Presence
  useEffect(() => {
    let active = true;

    (async () => {
      setLoading(true);
      const res = await fetchChatMessages(80);
      if (active) {
        setMessages(res.messages || []);
        setUsingFallback(Boolean(res.usingFallback));
        setLoading(false);
      }
    })();

    const unsubscribe = subscribeToChatRealtime({
      presenceUser: profile,
      onPresenceSync: (members) => {
        if (active) setOnlineMembers(members);
      },
      onInsert: (newMsg) => {
        if (!active) return;
        setMessages((prev) => {
          if (prev.some((m) => m.id === newMsg.id)) return prev;
          return [...prev, newMsg];
        });
      },
      onDelete: (deletedId) => {
        if (!active) return;
        setMessages((prev) => prev.filter((m) => m.id !== deletedId));
      },
    });

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [profile]);

  // Auto-scroll to newest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  async function handleSend(e) {
    e?.preventDefault();
    if (isGuest || sending) return;
    const trimmed = draft.trim();
    if (!trimmed) return;

    setSending(true);
    try {
      const created = await sendChatMessage({
        userId: profile.id,
        displayName: profile.display_name || 'Member',
        avatarUrl: profile.avatar_url || null,
        content: trimmed,
      });
      setDraft('');
      setMessages((prev) => {
        if (prev.some((m) => m.id === created.id)) return prev;
        return [...prev, created];
      });
    } catch (err) {
      onNotify?.(
        err?.message ||
          'Could not send message. Run supabase_migration.sql in Supabase first.',
        'error'
      );
    } finally {
      setSending(false);
    }
  }

  async function handleDelete(msgId) {
    if (isGuest || !profile) return;
    try {
      await deleteChatMessage(msgId, profile.id);
      setMessages((prev) => prev.filter((m) => m.id !== msgId));
      onNotify?.('Message deleted', 'success');
    } catch (err) {
      onNotify?.(err?.message || 'Could not delete message.', 'error');
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  const onlineCount = Math.max(1, onlineMembers.length);

  return (
    <div className="space-y-4">
      <BackButton onBack={onBack} label={backLabel} />

      <div className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden flex flex-col h-[72vh] min-h-[480px] max-h-[760px]">
        {/* Chat Header */}
        <div className="px-5 py-4 border-b border-slate-800 bg-slate-950/60 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-bold text-white leading-tight">
                Excel Tasks Lounge
              </h1>
              <p className="text-xs text-slate-400">
                Ask formula questions, share WPS tips &amp; celebrate Done ✓ wins
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <Users className="w-3.5 h-3.5" />
            <span>
              {onlineCount} {onlineCount === 1 ? 'Active' : 'Active Now'}
            </span>
          </div>
        </div>

        {/* Optional Migration Hint if table not yet created */}
        {usingFallback && (
          <div className="px-5 py-2.5 bg-slate-950/80 border-b border-slate-800 flex items-center gap-2 text-xs text-slate-400">
            <Info className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>
              Preview lounge active locally — run <code className="font-mono text-emerald-300">supabase_migration.sql</code> in Supabase SQL Editor to sync live chat across all laptops.
            </span>
          </div>
        )}

        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-4">
          {loading ? (
            <div className="h-full flex items-center justify-center text-xs text-slate-400">
              Loading recent messages...
            </div>
          ) : messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-2 text-slate-400">
              <MessageSquare className="w-8 h-8 text-slate-600" />
              <p className="text-sm font-medium text-slate-300">
                No messages yet
              </p>
              <p className="text-xs max-w-xs">
                Say hello or share which Excel task you&apos;re practicing today!
              </p>
            </div>
          ) : (
            messages.map((msg) => {
              const isOwn = !isGuest && profile && msg.user_id === profile.id;
              return (
                <div
                  key={msg.id}
                  className={`group flex items-end gap-2.5 ${
                    isOwn ? 'flex-row-reverse' : 'flex-row'
                  }`}
                >
                  <UserAvatar
                    displayName={msg.display_name}
                    avatarUrl={isOwn ? profile.avatar_url : msg.avatar_url}
                    size="xs"
                  />

                  <div
                    className={`max-w-[78%] sm:max-w-[68%] flex flex-col ${
                      isOwn ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`flex items-center gap-2 mb-1 px-1 text-[11px] text-slate-400 ${
                        isOwn ? 'flex-row-reverse' : 'flex-row'
                      }`}
                    >
                      <span className="font-semibold text-slate-300">
                        {isOwn ? 'You' : msg.display_name}
                      </span>
                      <span>{formatChatTime(msg.created_at)}</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {isOwn && (
                        <button
                          type="button"
                          onClick={() => handleDelete(msg.id)}
                          title="Delete message"
                          aria-label="Delete your message"
                          className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}

                      <div
                        className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap break-words ${
                          isOwn
                            ? 'bg-emerald-500 text-slate-950 font-medium rounded-br-sm'
                            : 'bg-slate-800 text-slate-100 border border-slate-700/70 rounded-bl-sm'
                        }`}
                      >
                        {msg.content}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        {/* Bottom Composer Bar */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/70">
          {isGuest ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-2">
              <p className="text-xs text-slate-400">
                You&apos;re reading the lounge in Guest Mode. Sign in to post messages and chat with friends.
              </p>
              <button
                type="button"
                onClick={onOpenAuth}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs transition-colors cursor-pointer shrink-0"
              >
                <LogIn className="w-3.5 h-3.5" />
                Sign in to join the chat
              </button>
            </div>
          ) : (
            <form onSubmit={handleSend} className="space-y-2">
              <div className="flex items-end gap-2.5">
                <textarea
                  rows={1}
                  maxLength={MAX_CHARS}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Write a message... (Enter to send, Shift+Enter for newline)"
                  className="flex-1 resize-none px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-500 max-h-28"
                />
                <button
                  type="submit"
                  disabled={sending || !draft.trim()}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-semibold text-sm transition-colors cursor-pointer shrink-0"
                >
                  <Send className="w-4 h-4" />
                  <span className="hidden sm:inline">Send</span>
                </button>
              </div>
              <div className="flex items-center justify-between px-1 text-[11px] text-slate-500">
                <span>Press Enter to send • Shift+Enter for newline</span>
                <span
                  className={
                    draft.length >= MAX_CHARS - 40 ? 'text-amber-400 font-semibold' : ''
                  }
                >
                  {draft.length}/{MAX_CHARS}
                </span>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
