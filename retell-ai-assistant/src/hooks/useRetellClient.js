/**
 * useRetellClient.js
 * Custom hook wrapping the Retell Web SDK (retell-client-js-sdk).
 * Manages voice call lifecycle and dispatches transcript to useChatStore.
 */

import { useRef, useCallback, useEffect } from 'react';
import { RetellWebClient } from 'retell-client-js-sdk';
import { toast } from 'react-hot-toast';
import useRetellStore from '../store/useRetellStore';
import useAppStore from '../store/useAppStore';
import useChatStore from '../store/useChatStore';
import { createWebCall } from '../services/retellApi';

// Singleton SDK instance (persisted across re-renders)
let retellClientInstance = null;

const getRetellClient = () => {
  if (!retellClientInstance) {
    retellClientInstance = new RetellWebClient();
  }
  return retellClientInstance;
};

const useRetellClient = () => {
  const { apiKey, agentId, setConnectionStatus } = useAppStore();
  const {
    setCallStatus,
    setCallId,
    setMuted,
    setAISpeaking,
    setUserSpeaking,
    setTranscript,
    setError,
    resetCall,
    isMuted,
  } = useRetellStore();

  const { activeConversationId, newConversation, addMessage, updateLastMessage } =
    useChatStore();

  // Track which conversation the current call belongs to
  const callConversationId = useRef(null);
  // Track last seen transcript to detect new messages
  const lastTranscriptRef = useRef([]);

  /**
   * Sync transcript updates → chat messages.
   * Each time the SDK emits `update`, we compare transcript length and
   * upsert new messages into the active conversation.
   */
  const syncTranscriptToChat = useCallback(
    (transcript, conversationId) => {
      if (!transcript || !conversationId) return;

      const prev = lastTranscriptRef.current;
      const convId = conversationId;

      // Process each transcript entry
      transcript.forEach((entry, idx) => {
        const prevEntry = prev[idx];
        const role = entry.role === 'agent' ? 'assistant' : 'user';
        const content = entry.content || '';

        if (!content.trim()) return;

        if (!prevEntry) {
          // New message — add it
          addMessage(convId, {
            role,
            content,
            isVoice: true,
          });
        } else if (prevEntry.content !== content) {
          // Existing message updated — update the last message of this role
          updateLastMessage(convId, { content });
        }
      });

      lastTranscriptRef.current = transcript;
    },
    [addMessage, updateLastMessage]
  );

  // Ref to hold the connection timeout handle
  const connectionTimeoutRef = useRef(null);

  /**
   * Start a Retell voice call.
   */
  const startCall = useCallback(async () => {
    if (!apiKey || !agentId) {
      toast.error('Please configure your API Key and Agent ID in Settings.');
      return;
    }

    try {
      setCallStatus('connecting');
      setConnectionStatus('active');

      // Create or reuse conversation
      let convId = activeConversationId;
      if (!convId) {
        convId = newConversation();
      }
      callConversationId.current = convId;
      lastTranscriptRef.current = [];

      // Get access token from Retell REST API
      const callData = await createWebCall(apiKey, agentId);
      const { access_token, call_id } = callData;

      setCallId(call_id);

      // Get SDK instance — remove old listeners first to avoid stacking
      const client = getRetellClient();
      if (typeof client.removeAllListeners === 'function') {
        client.removeAllListeners();
      }

      // ── Connection timeout (15 s) ───────────────────────────────────────
      // If `call_started` never fires within 15 s, bail out gracefully.
      connectionTimeoutRef.current = setTimeout(() => {
        const status = useRetellStore.getState().callStatus;
        if (status === 'connecting') {
          console.error('[Retell] Connection timeout — call_started never fired.');
          toast.error('Connection timed out. Check your API key, Agent ID, and internet connection.');
          if (typeof client.removeAllListeners === 'function') client.removeAllListeners();
          resetCall();
          setConnectionStatus('error');
        }
      }, 15000);

      client.on('call_started', () => {
        clearTimeout(connectionTimeoutRef.current);
        setCallStatus('active');
        toast.success('Voice call connected!', { icon: '🎙️' });
      });

      client.on('call_ended', () => {
        clearTimeout(connectionTimeoutRef.current);
        setCallStatus('idle');
        setConnectionStatus('connected');
        setAISpeaking(false);
        setUserSpeaking(false);
        toast('Call ended', { icon: '📞' });
      });

      client.on('agent_start_talking', () => {
        setAISpeaking(true);
      });

      client.on('agent_stop_talking', () => {
        setAISpeaking(false);
      });

      client.on('update', (update) => {
        if (update?.transcript) {
          setTranscript(update.transcript);
          syncTranscriptToChat(update.transcript, callConversationId.current);
        }
      });

      client.on('error', (error) => {
        clearTimeout(connectionTimeoutRef.current);
        console.error('[Retell] Call error:', error);
        setError(error?.message || 'Unknown call error');
        setCallStatus('idle');
        setConnectionStatus('error');
        toast.error(`Call error: ${error?.message || 'Unknown error'}`);
        resetCall();
      });

      // Start the call
      await client.startCall({ accessToken: access_token });
    } catch (err) {
      clearTimeout(connectionTimeoutRef.current);
      console.error('[Retell] Failed to start call:', err);
      const msg = err?.response?.data?.message || err?.message || 'Failed to start call';
      setCallStatus('idle');
      setConnectionStatus('error');
      setError(msg);
      toast.error(msg);
      resetCall();
    }
  }, [
    apiKey, agentId, activeConversationId,
    setCallStatus, setConnectionStatus, setCallId,
    setAISpeaking, setUserSpeaking, setTranscript, setError, resetCall,
    newConversation, syncTranscriptToChat,
  ]);

  /**
   * Stop the active call.
   */
  const stopCall = useCallback(() => {
    try {
      setCallStatus('ending');
      const client = getRetellClient();
      client.stopCall();
    } catch (err) {
      console.error('[Retell] Failed to stop call:', err);
      resetCall();
    }
  }, [setCallStatus, resetCall]);

  /**
   * Toggle microphone mute.
   */
  const toggleMute = useCallback(() => {
    try {
      const client = getRetellClient();
      const newMuted = !isMuted;
      client.mute(newMuted);
      setMuted(newMuted);
      toast(newMuted ? 'Microphone muted' : 'Microphone unmuted', {
        icon: newMuted ? '🔇' : '🎤',
      });
    } catch (err) {
      console.error('[Retell] Failed to toggle mute:', err);
    }
  }, [isMuted, setMuted]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearTimeout(connectionTimeoutRef.current);
      if (retellClientInstance) {
        try {
          retellClientInstance.stopCall();
        } catch {}
      }
    };
  }, []);

  return { startCall, stopCall, toggleMute };
};

export default useRetellClient;
