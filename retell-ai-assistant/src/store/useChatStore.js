/**
 * useChatStore.js
 * Manages chat history: conversations list and messages per conversation.
 * Persisted to localStorage via Zustand persist middleware.
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { generateId, generateConversationTitle } from '../utils/formatters';

const useChatStore = create(
  persist(
    (set, get) => ({
      // Array of conversation objects: { id, title, createdAt, updatedAt }
      conversations: [],

      // ID of the currently active conversation
      activeConversationId: null,

      // Messages for the active conversation: { id, role, content, timestamp, isVoice }
      messages: {},

      // Search query for sidebar
      searchQuery: '',

      // ── Conversation Actions ───────────────────────────────────────────────

      /**
       * Create a new conversation and activate it.
       */
      newConversation: () => {
        const id = generateId();
        const now = new Date().toISOString();
        const conv = {
          id,
          title: 'New Conversation',
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({
          conversations: [conv, ...state.conversations],
          activeConversationId: id,
          messages: { ...state.messages, [id]: [] },
        }));
        return id;
      },

      /**
       * Set the active conversation by ID.
       */
      setActiveConversation: (id) => set({ activeConversationId: id }),

      /**
       * Rename a conversation.
       */
      renameConversation: (id, title) =>
        set((state) => ({
          conversations: state.conversations.map((c) =>
            c.id === id ? { ...c, title, updatedAt: new Date().toISOString() } : c
          ),
        })),

      /**
       * Delete a conversation and its messages.
       */
      deleteConversation: (id) =>
        set((state) => {
          const remaining = state.conversations.filter((c) => c.id !== id);
          const newMessages = { ...state.messages };
          delete newMessages[id];

          // If we deleted the active conversation, activate the next one
          const nextActive =
            state.activeConversationId === id
              ? remaining[0]?.id || null
              : state.activeConversationId;

          return {
            conversations: remaining,
            messages: newMessages,
            activeConversationId: nextActive,
          };
        }),

      /**
       * Clear all messages in a conversation.
       */
      clearConversation: (id) =>
        set((state) => ({
          messages: { ...state.messages, [id]: [] },
        })),

      // ── Message Actions ────────────────────────────────────────────────────

      /**
       * Add a message to a conversation.
       */
      addMessage: (conversationId, message) => {
        const id = conversationId || get().activeConversationId;
        if (!id) return;

        const newMessage = {
          id: generateId(),
          timestamp: new Date().toISOString(),
          ...message,
        };

        set((state) => {
          const existingMessages = state.messages[id] || [];
          const updatedMessages = [...existingMessages, newMessage];

          // Auto-title from first user message
          const conversation = state.conversations.find((c) => c.id === id);
          let updatedConversations = state.conversations;

          if (
            message.role === 'user' &&
            existingMessages.length === 0 &&
            conversation?.title === 'New Conversation'
          ) {
            const title = generateConversationTitle(message.content);
            updatedConversations = state.conversations.map((c) =>
              c.id === id
                ? { ...c, title, updatedAt: new Date().toISOString() }
                : c
            );
          } else {
            updatedConversations = state.conversations.map((c) =>
              c.id === id ? { ...c, updatedAt: new Date().toISOString() } : c
            );
          }

          return {
            messages: { ...state.messages, [id]: updatedMessages },
            conversations: updatedConversations,
          };
        });

        return newMessage;
      },

      /**
       * Update the last message in a conversation (e.g., streaming append).
       */
      updateLastMessage: (conversationId, updater) => {
        const id = conversationId || get().activeConversationId;
        if (!id) return;
        set((state) => {
          const msgs = [...(state.messages[id] || [])];
          if (msgs.length === 0) return {};
          const last = { ...msgs[msgs.length - 1], ...updater };
          msgs[msgs.length - 1] = last;
          return { messages: { ...state.messages, [id]: msgs } };
        });
      },

      /**
       * Get messages for a specific conversation.
       */
      getMessages: (id) => {
        const state = get();
        return state.messages[id] || [];
      },

      // ── Search ─────────────────────────────────────────────────────────────

      setSearchQuery: (q) => set({ searchQuery: q }),

      getFilteredConversations: () => {
        const { conversations, searchQuery } = get();
        if (!searchQuery.trim()) return conversations;
        const q = searchQuery.toLowerCase();
        return conversations.filter((c) => c.title.toLowerCase().includes(q));
      },
    }),
    {
      name: 'retell_ai_chats',
      partialize: (state) => ({
        conversations: state.conversations,
        messages: state.messages,
        activeConversationId: state.activeConversationId,
      }),
    }
  )
);

export default useChatStore;
