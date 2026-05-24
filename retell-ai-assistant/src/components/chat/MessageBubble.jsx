/**
 * MessageBubble.jsx
 * Individual chat message with glassmorphism, markdown, copy, and timestamp.
 */

import { useState } from 'react';
import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Copy, Check, Bot, User, Mic } from 'lucide-react';
import { clsx } from 'clsx';
import { formatTime } from '../../utils/formatters';

const MessageBubble = ({ message, isLatest }) => {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 280, damping: 26 }}
      className={clsx(
        'group flex gap-3 px-4 py-2',
        isUser ? 'flex-row-reverse' : 'flex-row'
      )}
    >
      {/* Avatar */}
      <div className="flex-shrink-0 self-end mb-1">
        {isUser ? (
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center"
            style={{
              background: 'linear-gradient(135deg, rgba(124,58,237,0.5), rgba(6,182,212,0.4))',
              border: '1px solid rgba(139,92,246,0.35)',
            }}
          >
            <User size={14} className="text-neon-200" />
          </div>
        ) : (
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center"
            style={{
              background: 'linear-gradient(135deg, rgba(6,182,212,0.3), rgba(124,58,237,0.25))',
              border: '1px solid rgba(6,182,212,0.3)',
            }}
          >
            <Bot size={14} className="text-cyan-300" />
          </div>
        )}
      </div>

      {/* Message content */}
      <div
        className={clsx(
          'flex flex-col gap-1 max-w-[75%] min-w-0',
          isUser ? 'items-end' : 'items-start'
        )}
      >
        {/* Bubble */}
        <div className="relative group/bubble">
          {isUser ? (
            /* User bubble — gradient */
            <div
              className="px-4 py-3 rounded-2xl rounded-br-md text-sm text-white leading-relaxed"
              style={{
                background: 'linear-gradient(135deg, #6d28d9, #0e7490)',
                boxShadow: '0 4px 16px rgba(109,40,217,0.3)',
              }}
            >
              {message.content}
            </div>
          ) : (
            /* AI bubble — glassmorphism */
            <div
              className="px-4 py-3 rounded-2xl rounded-bl-md text-sm leading-relaxed"
              style={{
                background: 'rgba(13,21,37,0.75)',
                border: '1px solid rgba(139,92,246,0.15)',
                backdropFilter: 'blur(12px)',
                boxShadow: '0 4px 16px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.05)',
                color: '#e2e8f0',
              }}
            >
              <div className="prose-dark">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {message.content}
                </ReactMarkdown>
              </div>
            </div>
          )}

          {/* Copy button (hover) */}
          <motion.button
            initial={{ opacity: 0 }}
            whileHover={{ opacity: 1 }}
            onClick={handleCopy}
            className={clsx(
              'absolute top-2 opacity-0 group-hover/bubble:opacity-100 transition-opacity',
              'p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10',
              isUser ? '-left-8' : '-right-8'
            )}
            title="Copy message"
            aria-label="Copy message"
          >
            {copied ? (
              <Check size={12} className="text-emerald-400" />
            ) : (
              <Copy size={12} />
            )}
          </motion.button>
        </div>

        {/* Timestamp + voice badge */}
        <div
          className={clsx(
            'flex items-center gap-1.5 text-[10px] text-slate-600',
            'opacity-0 group-hover:opacity-100 transition-opacity duration-200',
            isUser ? 'flex-row-reverse' : 'flex-row'
          )}
        >
          <span>{formatTime(message.timestamp)}</span>
          {message.isVoice && (
            <span className="flex items-center gap-0.5 text-neon-500">
              <Mic size={9} /> voice
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default MessageBubble;
