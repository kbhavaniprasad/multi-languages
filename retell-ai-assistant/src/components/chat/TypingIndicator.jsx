/**
 * TypingIndicator.jsx
 * Animated "AI is thinking" indicator with bouncing dots.
 */

import { motion } from 'framer-motion';
import { Bot } from 'lucide-react';

const TypingIndicator = () => (
  <motion.div
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: 8 }}
    transition={{ duration: 0.25 }}
    className="flex items-end gap-3 px-4 py-2"
  >
    {/* Avatar */}
    <div
      className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
      style={{
        background: 'linear-gradient(135deg, rgba(124,58,237,0.35), rgba(6,182,212,0.25))',
        border: '1px solid rgba(139,92,246,0.3)',
      }}
    >
      <Bot size={14} className="text-neon-300" />
    </div>

    {/* Bubble */}
    <div
      className="px-4 py-3 rounded-2xl rounded-bl-md flex items-center gap-1.5"
      style={{
        background: 'rgba(13,21,37,0.75)',
        border: '1px solid rgba(139,92,246,0.15)',
        backdropFilter: 'blur(12px)',
      }}
    >
      <div className="typing-dot" />
      <div className="typing-dot" />
      <div className="typing-dot" />
    </div>
  </motion.div>
);

export default TypingIndicator;
