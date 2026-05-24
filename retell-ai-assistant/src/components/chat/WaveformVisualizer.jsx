/**
 * WaveformVisualizer.jsx
 * Animated audio waveform shown during active voice calls.
 * Uses CSS-animated bars for AI speaking, canvas bars for user speaking.
 */

import { motion } from 'framer-motion';

// CSS-based waveform (12 bars)
const CSSWaveform = ({ color = 'neon', size = 'md' }) => {
  const heights = [16, 24, 32, 40, 36, 28, 40, 32, 24, 36, 28, 20];
  const sizeMap = { sm: 0.6, md: 1, lg: 1.4 };
  const scale = sizeMap[size] || 1;

  return (
    <div className="flex items-center gap-[3px]">
      {heights.map((h, i) => (
        <div
          key={i}
          className="waveform-bar"
          style={{
            height: `${h * scale}px`,
            animationDelay: `${i * 0.08}s`,
            background:
              color === 'cyan'
                ? 'linear-gradient(to top, #06b6d4, #a5f3fc)'
                : color === 'rose'
                ? 'linear-gradient(to top, #f43f5e, #fb7185)'
                : 'linear-gradient(to top, #7c3aed, #06b6d4)',
          }}
        />
      ))}
    </div>
  );
};

/**
 * Full-width waveform card shown in the chat area during a call.
 */
const WaveformVisualizer = ({ isAISpeaking, isUserSpeaking, isActive }) => {
  if (!isActive) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      className="mx-4 my-2 px-6 py-4 rounded-2xl flex items-center justify-between gap-4"
      style={{
        background: 'rgba(13,21,37,0.7)',
        border: '1px solid rgba(139,92,246,0.15)',
        backdropFilter: 'blur(16px)',
      }}
    >
      {/* User speaking indicator */}
      <div className="flex flex-col items-center gap-1.5">
        <span className="text-[10px] text-slate-500 uppercase tracking-widest">You</span>
        {isUserSpeaking ? (
          <CSSWaveform color="rose" size="sm" />
        ) : (
          <div className="flex items-center gap-[3px]">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="w-[3px] h-2 rounded-full bg-slate-700" />
            ))}
          </div>
        )}
      </div>

      {/* Center status */}
      <div className="flex flex-col items-center gap-1">
        <div
          className="w-2 h-2 rounded-full animate-pulse"
          style={{
            background: isAISpeaking ? '#06b6d4' : isUserSpeaking ? '#f43f5e' : '#8b5cf6',
            boxShadow: `0 0 8px ${isAISpeaking ? '#06b6d4' : isUserSpeaking ? '#f43f5e' : '#8b5cf6'}`,
          }}
        />
        <span className="text-[10px] text-slate-500">
          {isAISpeaking ? 'AI Speaking' : isUserSpeaking ? 'Listening' : 'Connected'}
        </span>
      </div>

      {/* AI speaking indicator */}
      <div className="flex flex-col items-center gap-1.5">
        <span className="text-[10px] text-slate-500 uppercase tracking-widest">AI</span>
        {isAISpeaking ? (
          <CSSWaveform color="cyan" size="sm" />
        ) : (
          <div className="flex items-center gap-[3px]">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="w-[3px] h-2 rounded-full bg-slate-700" />
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export { CSSWaveform };
export default WaveformVisualizer;
