/**
 * useRetellStore.js
 * Real-time Retell call state: status, transcript, speaking indicators.
 */

import { create } from 'zustand';

const useRetellStore = create((set, get) => ({
  // 'idle' | 'connecting' | 'active' | 'ending'
  callStatus: 'idle',

  // Current call ID from Retell
  callId: null,

  // Whether the mic is muted
  isMuted: false,

  // Whether the AI is currently speaking
  isAISpeaking: false,

  // Whether the user is currently speaking (detected by SDK)
  isUserSpeaking: false,

  // Live transcript array: [{ role, content, words }]
  transcript: [],

  // Audio level 0–1 for waveform visualization
  audioLevel: 0,

  // Error message
  error: null,

  // ── Actions ──────────────────────────────────────────────────────────

  setCallStatus: (status) => set({ callStatus: status }),
  setCallId: (id) => set({ callId: id }),
  setMuted: (muted) => set({ isMuted: muted }),
  setAISpeaking: (speaking) => set({ isAISpeaking: speaking }),
  setUserSpeaking: (speaking) => set({ isUserSpeaking: speaking }),
  setAudioLevel: (level) => set({ audioLevel: level }),
  setError: (error) => set({ error }),

  /**
   * Update the live transcript from an SDK 'update' event.
   * The update contains a transcript array with role + content.
   */
  setTranscript: (transcript) => set({ transcript: transcript || [] }),

  /**
   * Reset all call state when call ends.
   */
  resetCall: () =>
    set({
      callStatus: 'idle',
      callId: null,
      isMuted: false,
      isAISpeaking: false,
      isUserSpeaking: false,
      transcript: [],
      audioLevel: 0,
      error: null,
    }),
}));

export default useRetellStore;
