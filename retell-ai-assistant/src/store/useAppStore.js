/**
 * useAppStore.js
 * Global application state: credentials, UI state, connection status.
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useAppStore = create(
  persist(
    (set) => ({
      // Credentials (persisted to localStorage)
      apiKey: 'key_3acd90982316f78ff63c2367469b',
      agentId: 'agent_cbc4d9dffbfd3df155cccb4828',

      // Connection status: 'idle' | 'verifying' | 'connected' | 'error' | 'active'
      connectionStatus: 'idle',
      connectionError: null,

      // UI State
      isSettingsOpen: false,
      isSidebarOpen: true,
      isMobileDrawerOpen: false,
      theme: 'dark',

      // Actions
      setApiKey: (key) => set({ apiKey: key }),
      setAgentId: (id) => set({ agentId: id }),

      setConnectionStatus: (status, error = null) =>
        set({ connectionStatus: status, connectionError: error }),

      setSettingsOpen: (open) => set({ isSettingsOpen: open }),
      setSidebarOpen: (open) => set({ isSidebarOpen: open }),
      setMobileDrawerOpen: (open) => set({ isMobileDrawerOpen: open }),
      toggleSidebar: () =>
        set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),

      setCredentials: ({ apiKey, agentId }) =>
        set({ apiKey, agentId, connectionStatus: 'idle', connectionError: null }),

      clearCredentials: () =>
        set({
          apiKey: '',
          agentId: '',
          connectionStatus: 'idle',
          connectionError: null,
        }),
    }),
    {
      name: 'retell_ai_app',
      partialize: (state) => ({
        apiKey: state.apiKey,
        agentId: state.agentId,
        isSidebarOpen: state.isSidebarOpen,
      }),
    }
  )
);

export default useAppStore;
