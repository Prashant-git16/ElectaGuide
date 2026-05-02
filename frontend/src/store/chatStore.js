import { create } from 'zustand';
import { chatService } from '../services/api';
import toast from 'react-hot-toast';

const useChatStore = create((set, get) => ({
  // ── State ───────────────────────────────────────────────────────────────
  sessions:        [],
  activeSessionId: null,
  messages:        [],       // messages for the active session
  isTyping:        false,    // AI is generating a response
  isLoading:       false,    // loading sessions / session data
  error:           null,

  // ── Session Actions ─────────────────────────────────────────────────────

  /** Create a new chat session and set it as active */
  createSession: async (context = {}) => {
    try {
      set({ isLoading: true, error: null });
      const res     = await chatService.createSession(context);
      const session = res.data.data;
      set((state) => ({
        sessions:        [session, ...state.sessions],
        activeSessionId: session.sessionId,
        messages:        [],
        isLoading:       false,
      }));
      return session.sessionId;
    } catch (err) {
      const msg = err?.response?.data?.error || 'Failed to create session';
      set({ error: msg, isLoading: false });
      toast.error(msg);
      return null;
    }
  },

  /** Load all user sessions (summary list) */
  loadSessions: async () => {
    try {
      set({ isLoading: true });
      const res = await chatService.getSessions();
      set({ sessions: res.data.data.sessions, isLoading: false });
    } catch (err) {
      set({ isLoading: false, error: err?.response?.data?.error || 'Failed to load sessions' });
    }
  },

  /** Load a specific session (sets activeSessionId and messages) */
  loadSession: async (sessionId) => {
    try {
      set({ isLoading: true, error: null });
      const res     = await chatService.getSession(sessionId);
      const session = res.data.data.session;
      set({
        activeSessionId: sessionId,
        messages:        session.messages || [],
        isLoading:       false,
      });
    } catch (err) {
      set({ isLoading: false, error: err?.response?.data?.error || 'Failed to load session' });
    }
  },

  /** Send a message — optimistically adds user msg, then adds AI response */
  sendMessage: async (sessionId, content) => {
    const userMessage = {
      role:      'user',
      content,
      timestamp: new Date().toISOString(),
      _id:       `temp-${Date.now()}`,
      optimistic: true,
    };

    // Optimistic update: show user message immediately
    set((state) => ({
      messages: [...state.messages, userMessage],
      isTyping: true,
      error:    null,
    }));

    try {
      const res  = await chatService.sendMessage(sessionId, { content });
      const data = res.data.data;

      const aiMessage = {
        role:      'assistant',
        content:   data.message.content,
        timestamp: data.message.timestamp,
        _id:       `ai-${Date.now()}`,
      };

      // Replace optimistic message + add AI response
      set((state) => ({
        messages: [
          ...state.messages.filter((m) => !m.optimistic),
          { ...userMessage, optimistic: false },
          aiMessage,
        ],
        isTyping: false,
        // Update session title if it changed
        sessions: state.sessions.map((s) =>
          s.sessionId === sessionId ? { ...s, title: data.title || s.title } : s
        ),
      }));

      return aiMessage;
    } catch (err) {
      // Remove optimistic message on failure
      set((state) => ({
        messages: state.messages.filter((m) => !m.optimistic),
        isTyping: false,
        error:    err?.response?.data?.error || 'Failed to send message',
      }));
      toast.error('Failed to get AI response. Please try again.');
      return null;
    }
  },

  /** Soft-delete a session */
  deleteSession: async (sessionId) => {
    try {
      await chatService.deleteSession(sessionId);
      set((state) => ({
        sessions:        state.sessions.filter((s) => s.sessionId !== sessionId),
        activeSessionId: state.activeSessionId === sessionId ? null : state.activeSessionId,
        messages:        state.activeSessionId === sessionId ? [] : state.messages,
      }));
      toast.success('Conversation deleted.');
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Failed to delete session');
    }
  },

  /** Set the active session manually */
  setActiveSession: (sessionId) => {
    set({ activeSessionId: sessionId });
  },

  /** Clear error */
  clearError: () => set({ error: null }),

  /** Clear all state (e.g. on logout) */
  reset: () => set({
    sessions:        [],
    activeSessionId: null,
    messages:        [],
    isTyping:        false,
    isLoading:       false,
    error:           null,
  }),
}));

export default useChatStore;
