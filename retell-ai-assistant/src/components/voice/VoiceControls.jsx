/**
 * VoiceControls.jsx
 * Microphone / call control panel with animated pulse rings,
 * mute toggle, and end-call button.
 */

import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, PhoneOff, Loader2, Volume2, VolumeX } from 'lucide-react';
import { clsx } from 'clsx';
import useRetellStore from '../../store/useRetellStore';
import useRetellClient from '../../hooks/useRetellClient';
import useAppStore from '../../store/useAppStore';
import { CSSWaveform } from '../chat/WaveformVisualizer';

const VoiceControls = () => {
  const { callStatus, isMuted, isAISpeaking, isUserSpeaking } = useRetellStore();
  const { startCall, stopCall, toggleMute } = useRetellClient();
  const { apiKey, agentId, setSettingsOpen } = useAppStore();

  const isIdle = callStatus === 'idle';
  const isConnecting = callStatus === 'connecting';
  const isActive = callStatus === 'active';
  const isEnding = callStatus === 'ending';
  const hasCredentials = !!(apiKey && agentId);

  const handleMicClick = () => {
    if (!hasCredentials) {
      setSettingsOpen(true);
      return;
    }
    if (isIdle) startCall();
  };

  return (
    <div className="flex items-center justify-center gap-4 px-6 py-4">
      {/* Status label */}
      <div className="hidden sm:flex flex-col items-end min-w-[90px]">
        <span className="text-xs text-slate-500 leading-none">
          {isIdle && (hasCredentials ? 'Ready' : 'Not Configured')}
          {isConnecting && 'Connecting...'}
          {isActive && (isAISpeaking ? 'AI Speaking' : isUserSpeaking ? 'Listening...' : 'Call Active')}
          {isEnding && 'Ending...'}
        </span>
        {isActive && (
          <div className="mt-1.5">
            <CSSWaveform
              color={isAISpeaking ? 'cyan' : isUserSpeaking ? 'rose' : 'neon'}
              size="sm"
            />
          </div>
        )}
      </div>

      {/* Mute button (only during call) */}
      <AnimatePresence>
        {isActive && (
          <motion.button
            key="mute-btn"
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7 }}
            id="mute-btn"
            onClick={toggleMute}
            className={clsx(
              'w-11 h-11 rounded-2xl flex items-center justify-center transition-all duration-200 border',
              isMuted
                ? 'bg-rose-500/15 border-rose-500/30 text-rose-400 hover:bg-rose-500/25'
                : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10 hover:text-white'
            )}
            title={isMuted ? 'Unmute' : 'Mute'}
            aria-label={isMuted ? 'Unmute microphone' : 'Mute microphone'}
          >
            {isMuted ? <MicOff size={18} /> : <Volume2 size={18} />}
          </motion.button>
        )}
      </AnimatePresence>

      {/* Main Mic / Call Button */}
      <div className="relative">
        {/* Ripple rings (recording state) */}
        {isActive && (
          <>
            <div className="mic-ripple" />
            <div className="mic-ripple" />
            <div className="mic-ripple" />
          </>
        )}

        <motion.button
          id="mic-call-btn"
          whileHover={{ scale: isIdle ? 1.06 : 1 }}
          whileTap={{ scale: 0.94 }}
          onClick={handleMicClick}
          disabled={isConnecting || isEnding}
          className={clsx(
            'relative w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-300',
            'disabled:cursor-not-allowed disabled:opacity-70'
          )}
          style={
            isActive
              ? {
                  background: 'linear-gradient(135deg, #e11d48, #f43f5e)',
                  boxShadow: '0 0 24px rgba(244,63,94,0.5)',
                  border: '2px solid rgba(244,63,94,0.4)',
                }
              : isConnecting || isEnding
              ? {
                  background: 'rgba(139,92,246,0.2)',
                  border: '2px solid rgba(139,92,246,0.3)',
                }
              : {
                  background: 'linear-gradient(135deg, #7c3aed, #06b6d4)',
                  boxShadow: hasCredentials
                    ? '0 0 24px rgba(139,92,246,0.4)'
                    : 'none',
                  border: '2px solid rgba(139,92,246,0.4)',
                }
          }
          aria-label={isActive ? 'Call active' : 'Start voice call'}
          title={isActive ? 'Call active' : hasCredentials ? 'Start voice call' : 'Configure API key first'}
        >
          {isConnecting || isEnding ? (
            <Loader2 size={26} className="text-white animate-spin" />
          ) : isActive ? (
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
            >
              <Mic size={26} className="text-white" />
            </motion.div>
          ) : (
            <Mic size={26} className="text-white" />
          )}
        </motion.button>
      </div>

      {/* End Call button */}
      <AnimatePresence>
        {isActive && (
          <motion.button
            key="end-call-btn"
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7 }}
            id="end-call-btn"
            onClick={stopCall}
            className="w-11 h-11 rounded-2xl flex items-center justify-center bg-rose-500/15 border border-rose-500/30 text-rose-400 hover:bg-rose-500/25 transition-all duration-200"
            title="End call"
            aria-label="End voice call"
          >
            <PhoneOff size={18} />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Idle spacer (right side symmetry) */}
      {isIdle && <div className="w-11 hidden sm:block" />}
    </div>
  );
};

export default VoiceControls;
