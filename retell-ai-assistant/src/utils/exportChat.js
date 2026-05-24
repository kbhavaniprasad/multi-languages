/**
 * exportChat.js
 * Utilities for exporting chat conversations to different formats.
 */

import { formatTime } from './formatters';

/**
 * Export conversation as plain text
 */
export const exportAsText = (conversation, messages) => {
  const title = conversation?.title || 'Conversation';
  const date = new Date(conversation?.createdAt).toLocaleDateString();

  const lines = [
    `=== ${title} ===`,
    `Date: ${date}`,
    ``,
    ...messages.map((msg) => {
      const role = msg.role === 'user' ? 'You' : 'AI Assistant';
      const time = formatTime(msg.timestamp);
      return `[${time}] ${role}:\n${msg.content}\n`;
    }),
  ];

  return lines.join('\n');
};

/**
 * Export conversation as JSON
 */
export const exportAsJSON = (conversation, messages) => {
  return JSON.stringify(
    {
      title: conversation?.title,
      createdAt: conversation?.createdAt,
      messages: messages.map((m) => ({
        role: m.role,
        content: m.content,
        timestamp: m.timestamp,
      })),
    },
    null,
    2
  );
};

/**
 * Trigger browser file download
 */
export const downloadFile = (content, filename, type = 'text/plain') => {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

/**
 * Export conversation (orchestrator)
 */
export const exportConversation = (conversation, messages, format = 'text') => {
  const safeName = (conversation?.title || 'conversation')
    .replace(/[^a-z0-9]/gi, '_')
    .toLowerCase();

  if (format === 'json') {
    const content = exportAsJSON(conversation, messages);
    downloadFile(content, `${safeName}.json`, 'application/json');
  } else {
    const content = exportAsText(conversation, messages);
    downloadFile(content, `${safeName}.txt`, 'text/plain');
  }
};
