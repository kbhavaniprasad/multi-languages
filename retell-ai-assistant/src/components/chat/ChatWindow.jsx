/**
 * ChatWindow.jsx
 * Main chat area: message list, welcome screen, waveform, and input.
 */

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Trash2, Download, Zap, Mic } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { clsx } from 'clsx';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import WaveformVisualizer from './WaveformVisualizer';
import VoiceControls from '../voice/VoiceControls';
import useChatStore from '../../store/useChatStore';
import useRetellStore from '../../store/useRetellStore';
import useAppStore from '../../store/useAppStore';
import { exportConversation } from '../../utils/exportChat';
import { generateId } from '../../utils/formatters';

/* ── Welcome / empty state ────────────────────────────────────────────── */
const WelcomeScreen = ({ onNewChat, hasCredentials, onOpenSettings }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="flex flex-col items-center justify-center h-full px-8 text-center"
  >
    {/* Animated orb */}
    <div className="relative mb-8">
      <div
        className="w-24 h-24 rounded-3xl flex items-center justify-center"
        style={{
          background: 'linear-gradient(135deg, rgba(124,58,237,0.35), rgba(6,182,212,0.25))',
          border: '1px solid rgba(139,92,246,0.3)',
          boxShadow: '0 0 40px rgba(139,92,246,0.25)',
        }}
      >
        <Zap size={40} className="text-neon-300" />
      </div>
      {/* Ripple rings */}
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="absolute rounded-3xl border border-neon-500/20"
          style={{
            inset: `-${i * 12}px`,
            animation: `pulse ${1.5 + i * 0.5}s ease-in-out infinite`,
            animationDelay: `${i * 0.3}s`,
          }}
        />
      ))}
    </div>

    <h1 className="text-2xl font-bold text-white mb-2">
      Welcome to{' '}
      <span className="gradient-text">RetellVoice AI</span>
    </h1>
    <p className="text-slate-400 text-sm max-w-sm leading-relaxed mb-8">
      {hasCredentials
        ? 'Click the microphone button to start a voice conversation with your AI agent.'
        : 'Configure your Retell API credentials to get started.'}
    </p>

    <div className="flex flex-col sm:flex-row gap-3">
      {!hasCredentials ? (
        <button onClick={onOpenSettings} className="btn-primary">
          <Zap size={15} /> Configure API Key
        </button>
      ) : (
        <button onClick={onNewChat} className="btn-primary">
          <Mic size={15} /> Start Voice Call
        </button>
      )}
    </div>

    {/* Feature hints */}
    <div className="mt-12 grid grid-cols-3 gap-4 max-w-lg opacity-60">
      {[
        { icon: '🎙️', label: 'Voice First', desc: 'Speak naturally' },
        { icon: '💬', label: 'Live Transcript', desc: 'See what\'s said' },
        { icon: '📚', label: 'Chat History', desc: 'Review past calls' },
      ].map((item) => (
        <div key={item.label} className="flex flex-col items-center gap-1.5">
          <span className="text-2xl">{item.icon}</span>
          <span className="text-white text-xs font-medium">{item.label}</span>
          <span className="text-slate-600 text-[10px]">{item.desc}</span>
        </div>
      ))}
    </div>
  </motion.div>
);

/* ── Main ChatWindow ───────────────────────────────────────────────────── */
const ChatWindow = () => {
  const { apiKey, agentId, setSettingsOpen } = useAppStore();
  const {
    activeConversationId,
    conversations,
    messages: allMessages,
    newConversation,
    addMessage,
    clearConversation,
  } = useChatStore();
  const { callStatus, isAISpeaking, isUserSpeaking } = useRetellStore();

  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const messagesContainerRef = useRef(null);

  const activeConv = conversations.find((c) => c.id === activeConversationId);
  const messages = allMessages[activeConversationId] || [];
  const isCallActive = callStatus === 'active' || callStatus === 'connecting';
  const hasCredentials = !!(apiKey && agentId);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, isCallActive]);

  // Submit text message (adds to local chat only — Retell is voice-based)
  const handleSendMessage = async () => {
    const text = inputText.trim();
    if (!text || isSending) return;

    let convId = activeConversationId;
    if (!convId) convId = newConversation();

    setInputText('');
    setIsSending(true);

    addMessage(convId, { role: 'user', content: text, isVoice: false });

    // Simulate AI thinking then note (Retell is voice-only — user can type notes)
    setTimeout(() => {
      addMessage(convId, {
        role: 'assistant',
        content: '> 📞 **Voice call required**\n\nRetell AI uses voice conversations. Please click the **microphone button** to start a voice call and speak with your AI agent directly. Your question has been logged as a note.',
        isVoice: false,
      });
      setIsSending(false);
    }, 900);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleClearChat = () => {
    if (!activeConversationId) return;
    clearConversation(activeConversationId);
    toast('Chat cleared', { icon: '🧹' });
  };

  const handleExport = () => {
    if (messages.length === 0) {
      toast.error('No messages to export.');
      return;
    }
    exportConversation(activeConv, messages, 'text');
    toast.success('Conversation exported!');
  };

  // No active conversation → show welcome
  if (!activeConversationId) {
    return (
      <div className="flex flex-col h-full">
        <WelcomeScreen
          onNewChat={() => { newConversation(); }}
          hasCredentials={hasCredentials}
          onOpenSettings={() => setSettingsOpen(true)}
        />
        {/* Voice controls always visible */}
        <div className="flex-shrink-0 border-t border-[rgba(139,92,246,0.1)]">
          <VoiceControls />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Chat Header */}
      <div
        className="flex-shrink-0 flex items-center justify-between px-5 py-3 border-b border-[rgba(139,92,246,0.1)]"
        style={{ background: 'rgba(3,7,18,0.5)', backdropFilter: 'blur(12px)' }}
      >
        <div>
          <h2 className="text-sm font-semibold text-white truncate max-w-[200px]">
            {activeConv?.title || 'Conversation'}
          </h2>
          <p className="text-[11px] text-slate-500">
            {messages.length} message{messages.length !== 1 ? 's' : ''}
            {isCallActive && (
              <span className="ml-2 text-cyan-400 font-medium">• Live Call</span>
            )}
          </p>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={handleExport}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-white/5 transition-colors"
            title="Export conversation"
          >
            <Download size={15} />
          </button>
          <button
            onClick={handleClearChat}
            className="p-2 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/8 transition-colors"
            title="Clear chat"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      {/* Messages Area */}
      <div
        ref={messagesContainerRef}
        className="flex-1 overflow-y-auto py-4 space-y-1"
        style={{ scrollbarWidth: 'thin' }}
      >
        {messages.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center h-full text-center px-8"
          >
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3"
              style={{
                background: 'rgba(139,92,246,0.1)',
                border: '1px solid rgba(139,92,246,0.2)',
              }}
            >
              <Mic size={20} className="text-neon-400" />
            </div>
            <p className="text-slate-400 text-sm font-medium">
              {isCallActive ? 'Call connected! Start speaking...' : 'Start a voice call below'}
            </p>
            <p className="text-slate-600 text-xs mt-1">
              Your conversation transcript will appear here in real-time
            </p>
          </motion.div>
        ) : (
          <>
            <AnimatePresence initial={false}>
              {messages.map((msg, idx) => (
                <MessageBubble
                  key={msg.id}
                  message={msg}
                  isLatest={idx === messages.length - 1}
                />
              ))}
            </AnimatePresence>

            {/* Typing indicator when AI is speaking / processing */}
            <AnimatePresence>
              {(isAISpeaking || isSending) && (
                <TypingIndicator key="typing" />
              )}
            </AnimatePresence>
          </>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Waveform (during call) */}
      <AnimatePresence>
        {isCallActive && (
          <WaveformVisualizer
            key="waveform"
            isAISpeaking={isAISpeaking}
            isUserSpeaking={isUserSpeaking}
            isActive={isCallActive}
          />
        )}
      </AnimatePresence>

      {/* Voice Controls */}
      <div className="flex-shrink-0 border-t border-[rgba(139,92,246,0.1)]">
        <VoiceControls />
      </div>

      {/* Text Input Area */}
      <div
        className="flex-shrink-0 px-4 pb-4 pt-2"
        style={{ background: 'rgba(3,7,18,0.6)', backdropFilter: 'blur(12px)' }}
      >
        <div
          className="flex items-end gap-2 px-3 py-2 rounded-2xl"
          style={{
            background: 'rgba(13,21,37,0.8)',
            border: '1px solid rgba(139,92,246,0.15)',
            boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
          }}
        >
          <textarea
            ref={inputRef}
            id="chat-input"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a note or press Enter to send… (voice recommended)"
            rows={1}
            className="flex-1 bg-transparent text-sm text-slate-200 placeholder-slate-600 resize-none outline-none py-1.5 max-h-32 leading-relaxed"
            style={{ scrollbarWidth: 'none' }}
            onInput={(e) => {
              e.target.style.height = 'auto';
              e.target.style.height = `${Math.min(e.target.scrollHeight, 128)}px`;
            }}
          />

          {/* Send button */}
          <motion.button
            id="send-message-btn"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleSendMessage}
            disabled={!inputText.trim() || isSending}
            className={clsx(
              'flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200',
              inputText.trim()
                ? 'text-white cursor-pointer'
                : 'text-slate-600 cursor-not-allowed'
            )}
            style={
              inputText.trim()
                ? {
                    background: 'linear-gradient(135deg, #7c3aed, #06b6d4)',
                    boxShadow: '0 4px 12px rgba(139,92,246,0.4)',
                  }
                : { background: 'rgba(255,255,255,0.04)' }
            }
            aria-label="Send message"
          >
            <Send size={15} />
          </motion.button>
        </div>

        <p className="text-center text-[10px] text-slate-700 mt-2">
          <kbd className="px-1 rounded bg-white/5 border border-white/8 text-slate-600">Ctrl+N</kbd>{' '}
          new chat &nbsp;·&nbsp;{' '}
          <kbd className="px-1 rounded bg-white/5 border border-white/8 text-slate-600">Ctrl+/</kbd>{' '}
          settings &nbsp;·&nbsp;{' '}
          <kbd className="px-1 rounded bg-white/5 border border-white/8 text-slate-600">Ctrl+B</kbd>{' '}
          sidebar
        </p>
      </div>
    </div>
  );
};

export default ChatWindow;
