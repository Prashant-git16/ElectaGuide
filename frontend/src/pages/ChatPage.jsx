import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { 
  Send, Menu, MessageSquare, Plus, Trash2, 
  Copy, Check, MoreVertical, Search
} from 'lucide-react';

import useChatStore from '@store/authStore'; // Wait, let's import the correct chatStore
import chatStore from '@store/chatStore'; 
import useAuthStore from '@store/authStore';
import { cn } from '@/lib/utils';
import { Tooltip } from '@components/ui/Tooltip';
import { LoadingSpinner } from '@components/ui/LoadingSpinner';

const SUGGESTIONS = [
  "How do I register to vote? 🗳️",
  "Explain the Electoral College 🇺🇸",
  "What is ranked-choice voting? 📊",
  "When is the next election in India? 🇮🇳",
  "How does mail-in voting work? 📬",
  "Find my polling station 📍"
];

export default function ChatPage() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  
  // Zustand chat store
  const { 
    sessions, activeSessionId, messages, isTyping, error,
    loadSessions, loadSession, createSession, sendMessage, deleteSession, clearError
  } = chatStore();

  const [input, setInput] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  // Load all sessions on mount
  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  // Load specific session when URL changes
  useEffect(() => {
    if (sessionId) {
      loadSession(sessionId);
    } else if (activeSessionId) {
      // If we navigate to /chat but have an active session, reset it to empty
      chatStore.setState({ activeSessionId: null, messages: [] });
    }
  }, [sessionId, loadSession, activeSessionId]);

  // Scroll to bottom when messages change or typing status changes
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Auto-resize textarea
  const handleInput = (e) => {
    setInput(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;
    
    const content = input.trim();
    setInput('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';

    let currentSessionId = activeSessionId;
    
    // If no active session, create one first
    if (!currentSessionId) {
      currentSessionId = await createSession();
      if (currentSessionId) {
        navigate(`/chat/${currentSessionId}`, { replace: true });
      } else {
        return; // creation failed
      }
    }

    await sendMessage(currentSessionId, content);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleNewChat = () => {
    navigate('/chat');
    if (window.innerWidth < 768) setSidebarOpen(false);
  };

  return (
    <div className="flex h-[calc(100vh-theme(spacing.16)-theme(spacing.8))] bg-white dark:bg-midnight-500 rounded-2xl shadow-card overflow-hidden border border-parchment-300 dark:border-midnight-200/20">
      
      {/* ── Sidebar (Sessions List) ── */}
      <div className={cn(
        "flex flex-col border-r border-parchment-300 dark:border-midnight-200/20 bg-gray-50 dark:bg-midnight-500/50 transition-all duration-300 z-20",
        sidebarOpen ? "absolute inset-y-0 left-0 w-72 shadow-2xl" : "hidden md:flex md:w-72"
      )}>
        <div className="p-4 border-b border-parchment-300 dark:border-midnight-200/20 flex justify-between items-center bg-white dark:bg-midnight-500">
          <button 
            onClick={handleNewChat}
            className="w-full btn-primary py-2.5 gap-2 justify-center shadow-none text-sm"
          >
            <Plus size={16} /> New Chat
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          <div className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Conversations
          </div>
          {sessions.map(session => (
            <div 
              key={session.sessionId}
              className={cn(
                "group relative flex items-center justify-between p-3 rounded-xl cursor-pointer transition-colors",
                activeSessionId === session.sessionId 
                  ? "bg-navy-500 text-white shadow-md" 
                  : "text-gray-700 dark:text-gray-300 hover:bg-parchment-200 dark:hover:bg-white/5"
              )}
              onClick={() => {
                navigate(`/chat/${session.sessionId}`);
                if (window.innerWidth < 768) setSidebarOpen(false);
              }}
            >
              <div className="flex items-center gap-3 overflow-hidden">
                <MessageSquare size={16} className={activeSessionId === session.sessionId ? "text-gold-400" : "text-gray-400"} />
                <div className="truncate">
                  <p className="text-sm font-medium truncate pr-4">{session.title}</p>
                </div>
              </div>
              <button 
                onClick={(e) => { e.stopPropagation(); deleteSession(session.sessionId); if(activeSessionId === session.sessionId) navigate('/chat'); }}
                className={cn(
                  "absolute right-2 p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity",
                  activeSessionId === session.sessionId ? "hover:bg-white/20 text-white" : "hover:bg-white dark:hover:bg-gray-800 text-gray-500"
                )}
                title="Delete chat"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
          {sessions.length === 0 && (
            <p className="text-sm text-gray-500 text-center py-8">No saved conversations</p>
          )}
        </div>
      </div>

      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-black/50 z-10"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ── Main Chat Area ── */}
      <div className="flex-1 flex flex-col min-w-0 relative bg-parchment-50 dark:bg-midnight-500/20">
        
        {/* Header */}
        <div className="h-14 border-b border-parchment-300 dark:border-midnight-200/20 flex items-center justify-between px-4 bg-white/80 dark:bg-midnight-500/80 backdrop-blur-md sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setSidebarOpen(true)}
              className="md:hidden btn-icon p-1.5 text-gray-500 hover:text-navy-500"
            >
              <Menu size={20} />
            </button>
            <h2 className="font-semibold text-navy-500 dark:text-white truncate">
              {activeSessionId ? sessions.find(s => s.sessionId === activeSessionId)?.title || 'Conversation' : 'New Chat'}
            </h2>
          </div>
          {activeSessionId && (
            <Tooltip content="Options">
              <button className="btn-icon p-1.5 text-gray-500"><MoreVertical size={18} /></button>
            </Tooltip>
          )}
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
          {!activeSessionId && messages.length === 0 ? (
            // Empty State
            <div className="h-full flex flex-col items-center justify-center max-w-2xl mx-auto text-center px-4">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-navy-400 to-navy-600 flex items-center justify-center shadow-navy mb-6">
                <Vote size={40} className="text-gold-400" />
              </div>
              <h2 className="heading-md text-navy-500 dark:text-white mb-2">Ask ElectaGuide</h2>
              <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-md">
                Your non-partisan AI assistant for election deadlines, voting systems, and civic processes worldwide.
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
                {SUGGESTIONS.map(sug => (
                  <button 
                    key={sug}
                    onClick={() => { setInput(sug); textareaRef.current?.focus(); }}
                    className="p-3 text-sm text-left text-gray-600 dark:text-gray-300 bg-white dark:bg-midnight-500 border border-parchment-300 dark:border-midnight-200/20 rounded-xl hover:border-gold-400 dark:hover:border-gold-600 hover:shadow-sm transition-all"
                  >
                    {sug}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map((msg, i) => {
                const isUser = msg.role === 'user';
                return (
                  <div key={msg._id || i} className={cn("flex w-full", isUser ? "justify-end" : "justify-start")}>
                    <div className={cn("flex max-w-[85%] md:max-w-[75%] gap-3", isUser ? "flex-row-reverse" : "flex-row")}>
                      
                      {/* Avatar */}
                      <div className="flex-shrink-0 mt-auto">
                        {isUser ? (
                          user?.avatar ? (
                            <img src={user.avatar} alt="User" className="w-8 h-8 rounded-full ring-2 ring-white dark:ring-midnight-500" />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-navy-500 flex items-center justify-center text-white text-xs font-bold ring-2 ring-white dark:ring-midnight-500">
                              {user?.name?.[0]}
                            </div>
                          )
                        ) : (
                          <div className="w-8 h-8 rounded-lg bg-gold-500 flex items-center justify-center ring-2 ring-white dark:ring-midnight-500 shadow-sm">
                            <Vote size={16} className="text-midnight-500" />
                          </div>
                        )}
                      </div>

                      {/* Bubble */}
                      <div className="relative group/msg flex flex-col">
                        <div className={cn(
                          "px-4 py-3 shadow-sm",
                          isUser 
                            ? "bg-navy-500 text-white rounded-2xl rounded-br-sm" 
                            : "bg-white dark:bg-midnight-500/80 border border-parchment-300 dark:border-midnight-200/20 text-gray-800 dark:text-gray-100 rounded-2xl rounded-bl-sm border-l-4 border-l-gold-500"
                        )}>
                          {isUser ? (
                            <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                          ) : (
                            <div className="prose-civic max-w-none text-sm">
                              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                {msg.content}
                              </ReactMarkdown>
                            </div>
                          )}
                        </div>
                        
                        {/* Actions & Meta */}
                        <div className={cn("flex items-center gap-2 mt-1 px-1", isUser ? "justify-end" : "justify-start")}>
                          <span className="text-[10px] text-gray-400">
                            {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          {!isUser && (
                            <button 
                              onClick={() => handleCopy(msg.content, msg._id)}
                              className="text-gray-400 hover:text-navy-500 opacity-0 group-hover/msg:opacity-100 transition-opacity"
                            >
                              {copiedId === msg._id ? <Check size={12} className="text-sage-500"/> : <Copy size={12} />}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
              
              {/* Typing indicator */}
              {isTyping && (
                <div className="flex w-full justify-start">
                  <div className="flex max-w-[85%] gap-3">
                    <div className="flex-shrink-0 mt-auto">
                      <div className="w-8 h-8 rounded-lg bg-gold-500 flex items-center justify-center ring-2 ring-white shadow-sm">
                        <Vote size={16} className="text-midnight-500" />
                      </div>
                    </div>
                    <div className="bg-white dark:bg-midnight-500/80 border border-parchment-300 dark:border-midnight-200/20 rounded-2xl rounded-bl-sm border-l-4 border-l-gold-500 px-5 py-4 shadow-sm flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-gold-400 animate-bounce delay-100" />
                      <span className="w-2 h-2 rounded-full bg-gold-400 animate-bounce delay-200" />
                      <span className="w-2 h-2 rounded-full bg-gold-400 animate-bounce delay-300" />
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white/90 dark:bg-midnight-500/90 backdrop-blur-md border-t border-parchment-300 dark:border-midnight-200/20">
          <div className="max-w-4xl mx-auto relative flex items-end gap-2 bg-gray-50 dark:bg-midnight-200/10 rounded-2xl border border-gray-200 dark:border-gray-700/50 p-2 focus-within:ring-2 focus-within:ring-gold-500/30 focus-within:border-gold-500 transition-all shadow-inner">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={handleInput}
              onKeyDown={handleKeyDown}
              placeholder="Ask a question about an election..."
              className="flex-1 max-h-32 bg-transparent border-none outline-none resize-none py-2 px-3 text-sm text-gray-800 dark:text-gray-100 placeholder-gray-400"
              rows={1}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isTyping}
              className="w-10 h-10 rounded-xl bg-gold-500 hover:bg-gold-600 disabled:bg-gray-300 dark:disabled:bg-gray-700 disabled:text-gray-500 text-midnight-500 flex flex-shrink-0 items-center justify-center transition-colors mb-0.5 shadow-md disabled:shadow-none"
            >
              <Send size={18} className={input.trim() && !isTyping ? "ml-0.5" : ""} />
            </button>
            
            {/* Character counter warning */}
            {input.length > 800 && (
              <span className={cn(
                "absolute -top-6 right-2 text-xs font-medium",
                input.length >= 1000 ? "text-ember-500 animate-pulse" : "text-gray-400"
              )}>
                {input.length}/1000
              </span>
            )}
          </div>
          <p className="text-center mt-2 text-[10px] text-gray-400">
            ElectaGuide AI can make mistakes. Always verify voting deadlines with official sources.
          </p>
        </div>

      </div>
    </div>
  );
}