/**
 * Layout.jsx
 * Main app layout: sidebar + navbar + main content + mobile drawer.
 */

import { useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import ParticleBackground from '../ui/ParticleBackground';
import useAppStore from '../../store/useAppStore';

const Layout = ({ children }) => {
  const { isSidebarOpen, isMobileDrawerOpen, setMobileDrawerOpen } = useAppStore();

  return (
    <div className="min-h-screen flex flex-col bg-dark-950">
      {/* Decorative background orbs */}
      <div className="orb orb-1" aria-hidden="true" />
      <div className="orb orb-2" aria-hidden="true" />
      <div className="orb orb-3" aria-hidden="true" />

      {/* Particle canvas */}
      <ParticleBackground />

      {/* Navbar */}
      <Navbar />

      {/* Body (below navbar) */}
      <div className="flex flex-1 pt-16 relative z-10">
        {/* Desktop Sidebar */}
        <AnimatePresence initial={false}>
          {isSidebarOpen && (
            <motion.aside
              key="sidebar"
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 280, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="hidden md:flex flex-col flex-shrink-0 overflow-hidden h-[calc(100vh-64px)] sticky top-16"
              style={{
                background: 'rgba(7,13,26,0.7)',
                backdropFilter: 'blur(20px)',
                borderRight: '1px solid rgba(139,92,246,0.1)',
              }}
            >
              <Sidebar />
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {isMobileDrawerOpen && (
            <>
              {/* Backdrop */}
              <motion.div
                key="drawer-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-30 bg-black/60 md:hidden"
                onClick={() => setMobileDrawerOpen(false)}
              />
              {/* Drawer */}
              <motion.aside
                key="mobile-drawer"
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                className="fixed top-0 left-0 bottom-0 w-[280px] z-40 md:hidden flex flex-col"
                style={{
                  background: 'rgba(7,13,26,0.97)',
                  backdropFilter: 'blur(20px)',
                  borderRight: '1px solid rgba(139,92,246,0.15)',
                }}
              >
                <div className="h-16" /> {/* navbar spacer */}
                <Sidebar isMobile onClose={() => setMobileDrawerOpen(false)} />
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        {/* Main Content */}
        <main className="flex-1 flex flex-col min-w-0 h-[calc(100vh-64px)]">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
