/**
 * useKeyboardShortcuts.js
 * Global keyboard shortcut handler.
 *
 * Shortcuts:
 *   Ctrl+/  → Open Settings
 *   Ctrl+N  → New Chat
 *   Ctrl+B  → Toggle Sidebar
 *   Escape  → Close modals
 */

import { useEffect } from 'react';
import useAppStore from '../store/useAppStore';
import useChatStore from '../store/useChatStore';

const useKeyboardShortcuts = () => {
  const { setSettingsOpen, setMobileDrawerOpen, toggleSidebar, isSettingsOpen } =
    useAppStore();
  const { newConversation } = useChatStore();

  useEffect(() => {
    const handler = (e) => {
      const ctrl = e.ctrlKey || e.metaKey;

      // Ctrl+/ → Settings
      if (ctrl && e.key === '/') {
        e.preventDefault();
        setSettingsOpen(true);
        return;
      }

      // Ctrl+N → New Chat
      if (ctrl && e.key === 'n') {
        e.preventDefault();
        newConversation();
        return;
      }

      // Ctrl+B → Toggle Sidebar
      if (ctrl && e.key === 'b') {
        e.preventDefault();
        toggleSidebar();
        return;
      }

      // Escape → Close modals / drawers
      if (e.key === 'Escape') {
        if (isSettingsOpen) setSettingsOpen(false);
        setMobileDrawerOpen(false);
        return;
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isSettingsOpen, setSettingsOpen, setMobileDrawerOpen, toggleSidebar, newConversation]);
};

export default useKeyboardShortcuts;
