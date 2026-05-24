/**
 * formatters.js
 * Date/time and text formatting utilities.
 */

/**
 * Format a Date object to a human-readable time string (e.g. "2:34 PM")
 */
export const formatTime = (date) => {
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(date));
};

/**
 * Returns a "time ago" string, e.g. "3 minutes ago", "yesterday"
 */
export const timeAgo = (date) => {
  const now = new Date();
  const past = new Date(date);
  const diffMs = now - past;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHr = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHr / 24);

  if (diffSec < 60) return 'just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHr < 24) return `${diffHr}h ago`;
  if (diffDay === 1) return 'yesterday';
  if (diffDay < 7) return `${diffDay}d ago`;
  return past.toLocaleDateString();
};

/**
 * Generate a unique ID string
 */
export const generateId = () => {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
};

/**
 * Truncate text to a given length, adding ellipsis
 */
export const truncate = (text, length = 40) => {
  if (!text) return '';
  return text.length > length ? `${text.slice(0, length)}...` : text;
};

/**
 * Generate a default conversation title from first message
 */
export const generateConversationTitle = (firstMessage) => {
  if (!firstMessage) return 'New Conversation';
  return truncate(firstMessage, 35) || 'New Conversation';
};
