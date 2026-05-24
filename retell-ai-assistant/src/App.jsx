/**
 * App.jsx
 * Root application component.
 * Assembles Layout + ChatWindow + SettingsModal + keyboard shortcuts + toasts.
 */

import { useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import Layout from './components/layout/Layout';
import ChatWindow from './components/chat/ChatWindow';
import SettingsModal from './components/settings/SettingsModal';
import useKeyboardShortcuts from './hooks/useKeyboardShortcuts';
import useChatStore from './store/useChatStore';
import useAppStore from './store/useAppStore';

const App = () => {
  // Register global keyboard shortcuts
  useKeyboardShortcuts();

  const { conversations, activeConversationId, newConversation } = useChatStore();
  const { apiKey } = useAppStore();

  // On first load: if there are no conversations, create one
  useEffect(() => {
    if (conversations.length === 0) {
      newConversation();
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <Layout>
        <ChatWindow />
      </Layout>

      {/* Settings Modal */}
      <SettingsModal />

      {/* Toast Notifications */}
      <Toaster
        position="bottom-right"
        gutter={8}
        toastOptions={{
          duration: 4000,
          style: {
            background: 'rgba(13,21,37,0.95)',
            backdropFilter: 'blur(16px)',
            border: '1px solid rgba(139,92,246,0.2)',
            color: '#e2e8f0',
            fontSize: '13px',
            fontFamily: 'Inter, sans-serif',
            borderRadius: '12px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
            padding: '10px 14px',
          },
          success: {
            iconTheme: { primary: '#34d399', secondary: 'transparent' },
            style: {
              background: 'rgba(13,21,37,0.95)',
              border: '1px solid rgba(52,211,153,0.2)',
            },
          },
          error: {
            iconTheme: { primary: '#f43f5e', secondary: 'transparent' },
            style: {
              background: 'rgba(13,21,37,0.95)',
              border: '1px solid rgba(244,63,94,0.2)',
            },
          },
        }}
      />
    </>
  );
};

export default App;
