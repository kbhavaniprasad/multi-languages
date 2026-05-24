/**
 * Sidebar.jsx
 * Left panel: chat history list with search, rename, delete.
 * On mobile, renders as a slide-over drawer.
 */

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Search, Trash2, Edit3, MessageSquare, Settings,
  Download, X, ChevronRight, Clock,
} from 'lucide-react';
import { clsx } from 'clsx';
import { toast } from 'react-hot-toast';
import useAppStore from '../../store/useAppStore';
import useChatStore from '../../store/useChatStore';
import { exportConversation } from '../../utils/exportChat';
import { timeAgo } from '../../utils/formatters';

const ConversationItem = ({ conv, isActive, onSelect, onRename, onDelete, onExport }) => {
  const [showActions, setShowActions] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(conv.title);
  const inputRef = useRef(null);

  const handleRenameSubmit = () => {
    const trimmed = editTitle.trim();
    if (trimmed && trimmed !== conv.title) {
      onRename(conv.id, trimmed);
      toast.success('Conversation renamed');
    }
    setIsEditing(false);
  };

  const handleEditStart = (e) => {
    e.stopPropagation();
    setIsEditing(true);
    setEditTitle(conv.title);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -12 }}
      transition={{ duration: 0.2 }}
      className={clsx(
        'group relative flex items-center gap-2.5 px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-150',
        isActive
          ? 'bg-[rgba(139,92,246,0.15)] border border-[rgba(139,92,246,0.25)]'
          : 'hover:bg-white/4 border border-transparent hover:border-[rgba(139,92,246,0.1)]'
      )}
      onClick={() => !isEditing && onSelect(conv.id)}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      {/* Icon */}
      <div className={clsx(
        'flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center',
        isActive
          ? 'bg-[rgba(139,92,246,0.3)] text-neon-300'
          : 'bg-white/5 text-slate-500 group-hover:text-slate-400'
      )}>
        <MessageSquare size={13} />
      </div>

      {/* Title / Edit input */}
      <div className="flex-1 min-w-0">
        {isEditing ? (
          <input
            ref={inputRef}
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            onBlur={handleRenameSubmit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleRenameSubmit();
              if (e.key === 'Escape') setIsEditing(false);
            }}
            onClick={(e) => e.stopPropagation()}
            className="w-full bg-transparent text-white text-sm outline-none border-b border-neon-500/50"
          />
        ) : (
          <>
            <p className="text-sm font-medium text-slate-200 truncate leading-tight">
              {conv.title}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1">
              <Clock size={9} />
              {timeAgo(conv.updatedAt)}
            </p>
          </>
        )}
      </div>

      {/* Action buttons */}
      <AnimatePresence>
        {showActions && !isEditing && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.1 }}
            className="flex items-center gap-0.5"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={handleEditStart}
              className="p-1 rounded text-slate-500 hover:text-slate-200 hover:bg-white/10 transition-colors"
              title="Rename"
            >
              <Edit3 size={12} />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); onExport(conv.id); }}
              className="p-1 rounded text-slate-500 hover:text-slate-200 hover:bg-white/10 transition-colors"
              title="Export"
            >
              <Download size={12} />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); onDelete(conv.id); }}
              className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
              title="Delete"
            >
              <Trash2 size={12} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active indicator */}
      {isActive && (
        <div className="flex-shrink-0 w-1 h-1 rounded-full bg-neon-400" />
      )}
    </motion.div>
  );
};

const Sidebar = ({ isMobile = false, onClose }) => {
  const { setSettingsOpen } = useAppStore();
  const {
    conversations,
    activeConversationId,
    messages,
    newConversation,
    setActiveConversation,
    renameConversation,
    deleteConversation,
    searchQuery,
    setSearchQuery,
    getFilteredConversations,
  } = useChatStore();

  const filteredConvs = getFilteredConversations();

  const handleNewChat = () => {
    newConversation();
    if (isMobile) onClose?.();
  };

  const handleSelectConv = (id) => {
    setActiveConversation(id);
    if (isMobile) onClose?.();
  };

  const handleDelete = (id) => {
    deleteConversation(id);
    toast('Conversation deleted', { icon: '🗑️' });
  };

  const handleExport = (id) => {
    const conv = conversations.find((c) => c.id === id);
    const msgs = messages[id] || [];
    if (msgs.length === 0) {
      toast.error('No messages to export.');
      return;
    }
    exportConversation(conv, msgs, 'text');
    toast.success('Conversation exported!');
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-4 pt-4 pb-2 flex items-center justify-between">
        <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-widest">
          Conversations
        </h2>
        {isMobile && (
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* New Chat Button */}
      <div className="px-3 py-2">
        <button
          id="new-chat-btn"
          onClick={handleNewChat}
          className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group"
          style={{
            background: 'linear-gradient(135deg, rgba(124,58,237,0.2), rgba(6,182,212,0.12))',
            border: '1px solid rgba(139,92,246,0.25)',
            color: '#c4abff',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.boxShadow = '0 0 16px rgba(139,92,246,0.3)';
            e.currentTarget.style.borderColor = 'rgba(139,92,246,0.5)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.boxShadow = '';
            e.currentTarget.style.borderColor = 'rgba(139,92,246,0.25)';
          }}
        >
          <Plus size={16} className="group-hover:rotate-90 transition-transform duration-200" />
          New Conversation
        </button>
      </div>

      {/* Search */}
      <div className="px-3 pb-2">
        <div className="relative">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            id="search-chats"
            type="text"
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-2 rounded-lg text-xs text-slate-300 placeholder-slate-600 outline-none transition-all"
            style={{
              background: 'rgba(7,13,26,0.6)',
              border: '1px solid rgba(139,92,246,0.1)',
            }}
            onFocus={(e) => { e.target.style.borderColor = 'rgba(139,92,246,0.3)'; }}
            onBlur={(e) => { e.target.style.borderColor = 'rgba(139,92,246,0.1)'; }}
          />
        </div>
      </div>

      {/* Conversation List */}
      <div className="flex-1 overflow-y-auto px-3 pb-2 sidebar-scroll space-y-1">
        <AnimatePresence mode="popLayout">
          {filteredConvs.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="py-8 text-center"
            >
              <MessageSquare size={28} className="text-slate-700 mx-auto mb-2" />
              <p className="text-slate-600 text-xs">
                {searchQuery ? 'No conversations found' : 'No conversations yet'}
              </p>
              {!searchQuery && (
                <p className="text-slate-700 text-xs mt-1">Start a new chat above</p>
              )}
            </motion.div>
          ) : (
            filteredConvs.map((conv) => (
              <ConversationItem
                key={conv.id}
                conv={conv}
                isActive={conv.id === activeConversationId}
                onSelect={handleSelectConv}
                onRename={renameConversation}
                onDelete={handleDelete}
                onExport={handleExport}
              />
            ))
          )}
        </AnimatePresence>
      </div>

      {/* Footer: Settings */}
      <div className="px-3 py-3 border-t border-[rgba(139,92,246,0.08)]">
        <button
          id="sidebar-settings-btn"
          onClick={() => { setSettingsOpen(true); if (isMobile) onClose?.(); }}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-slate-400 text-sm hover:text-white hover:bg-white/5 transition-all"
        >
          <Settings size={15} />
          Settings
          <ChevronRight size={13} className="ml-auto opacity-40" />
        </button>

        {/* Version / branding */}
        <p className="text-[10px] text-slate-700 text-center mt-2">
          RetellVoice AI · v1.0.0
        </p>
      </div>
    </div>
  );

  return sidebarContent;
};

export default Sidebar;
