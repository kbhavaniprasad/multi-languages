/**
 * Navbar.jsx
 * Top navigation bar: logo, connection status badge, settings/profile icons.
 */

import { motion } from 'framer-motion';
import { Settings, Menu, Radio, Zap, User } from 'lucide-react';
import { clsx } from 'clsx';
import useAppStore from '../../store/useAppStore';
import useRetellStore from '../../store/useRetellStore';

const STATUS_CONFIG = {
  idle: {
    label: 'Not Configured',
    color: 'text-slate-400',
    dotColor: 'bg-slate-500',
    borderColor: 'border-slate-500/20',
    bg: 'bg-slate-500/8',
  },
  verifying: {
    label: 'Verifying...',
    color: 'text-amber-400',
    dotColor: 'bg-amber-400 animate-pulse',
    borderColor: 'border-amber-400/20',
    bg: 'bg-amber-400/8',
  },
  connected: {
    label: 'Connected',
    color: 'text-emerald-400',
    dotColor: 'bg-emerald-400',
    borderColor: 'border-emerald-400/20',
    bg: 'bg-emerald-400/8',
  },
  error: {
    label: 'Invalid Key',
    color: 'text-rose-400',
    dotColor: 'bg-rose-400',
    borderColor: 'border-rose-400/20',
    bg: 'bg-rose-400/8',
  },
  active: {
    label: 'Call Active',
    color: 'text-cyan-400',
    dotColor: 'bg-cyan-400 animate-pulse',
    borderColor: 'border-cyan-400/20',
    bg: 'bg-cyan-400/8',
  },
};

const Navbar = () => {
  const { connectionStatus, isSidebarOpen, setSettingsOpen, setMobileDrawerOpen, apiKey } =
    useAppStore();
  const { callStatus } = useRetellStore();

  // Determine display status
  const displayStatus =
    callStatus === 'active' || callStatus === 'connecting'
      ? 'active'
      : !apiKey
      ? 'idle'
      : connectionStatus;

  const config = STATUS_CONFIG[displayStatus] || STATUS_CONFIG.idle;

  return (
    <header
      className="fixed top-0 left-0 right-0 z-40 h-16 flex items-center px-4 gap-3"
      style={{
        background: 'rgba(3,7,18,0.85)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(139,92,246,0.1)',
      }}
    >
      {/* Mobile menu button */}
      <button
        id="mobile-menu-btn"
        onClick={() => setMobileDrawerOpen(true)}
        className="md:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
        aria-label="Open sidebar"
      >
        <Menu size={20} />
      </button>

      {/* Logo */}
      <motion.div
        className="flex items-center gap-2.5 flex-shrink-0"
        initial={{ opacity: 0, x: -12 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4 }}
      >
        {/* Animated orb logo */}
        <div className="relative w-8 h-8">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center"
            style={{
              background: 'linear-gradient(135deg, #7c3aed, #06b6d4)',
              boxShadow: '0 0 16px rgba(139,92,246,0.5)',
            }}
          >
            <Zap size={16} className="text-white" />
          </div>
          {/* Glow pulse */}
          <div
            className="absolute inset-0 rounded-xl animate-ping opacity-20"
            style={{ background: 'linear-gradient(135deg, #7c3aed, #06b6d4)' }}
          />
        </div>

        <div className="hidden sm:block">
          <span className="text-base font-bold gradient-text tracking-tight">
            RetellVoice
          </span>
          <span className="hidden lg:block text-[10px] text-slate-500 -mt-1 tracking-widest uppercase">
            AI Assistant
          </span>
        </div>
      </motion.div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Connection Status Badge */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className={clsx(
          'hidden sm:flex status-badge border',
          config.color,
          config.borderColor
        )}
        style={{ background: config.bg.replace('/8', '/10') }}
      >
        <span
          className={clsx('w-1.5 h-1.5 rounded-full flex-shrink-0', config.dotColor)}
        />
        <span>{config.label}</span>
      </motion.div>

      {/* Radio icon for call active (mobile) */}
      {(callStatus === 'active') && (
        <motion.div
          animate={{ scale: [1, 1.15, 1] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="sm:hidden text-cyan-400"
        >
          <Radio size={18} />
        </motion.div>
      )}

      {/* Settings Button */}
      <button
        id="navbar-settings-btn"
        onClick={() => setSettingsOpen(true)}
        className="p-2 rounded-xl text-slate-400 hover:text-white transition-all hover:bg-white/5 hover:shadow-neon-sm"
        aria-label="Open settings (Ctrl+/)"
        title="Settings (Ctrl+/)"
      >
        <Settings size={18} />
      </button>

      {/* Profile Avatar */}
      <div
        className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 cursor-pointer"
        style={{
          background: 'linear-gradient(135deg, rgba(124,58,237,0.4), rgba(6,182,212,0.3))',
          border: '1px solid rgba(139,92,246,0.3)',
        }}
        aria-label="User profile"
      >
        <User size={15} className="text-neon-300" />
      </div>
    </header>
  );
};

export default Navbar;
