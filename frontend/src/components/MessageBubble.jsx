import React, { useState, useEffect, useRef } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { Copy, Download, ThumbsUp, ThumbsDown } from 'lucide-react';
import Prism from 'prismjs';
import 'prismjs/themes/prism-tomorrow.css';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-java';
import 'prismjs/components/prism-c';
import 'prismjs/components/prism-cpp';

const MessageBubble = ({ message, onDelete }) => {
  const [copied, setCopied] = useState(false);
  const codeRef = useRef(null);

  useEffect(() => {
    if (codeRef.current) {
      Prism.highlightElement(codeRef.current);
    }
  }, [message.content]);

  const isUser = message.sender === 'user';

  // Extract code blocks from content
  const parseContent = (content) => {
    const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
    const parts = [];
    let lastIndex = 0;

    content.replace(codeBlockRegex, (match, language, code, index) => {
      if (index > lastIndex) {
        parts.push({
          type: 'text',
          content: content.substring(lastIndex, index),
        });
      }
      parts.push({
        type: 'code',
        language: language || 'javascript',
        content: code.trim(),
      });
      lastIndex = index + match.length;
      return match;
    });

    if (lastIndex < content.length) {
      parts.push({
        type: 'text',
        content: content.substring(lastIndex),
      });
    }

    return parts.length > 0 ? parts : [{ type: 'text', content }];
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadCode = (code, language) => {
    const element = document.createElement('a');
    const file = new Blob([code], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `code.${language}`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const parts = parseContent(message.content);

  return (
    <div className={`flex gap-3 mb-4 ${isUser ? 'flex-row-reverse' : ''}`}>
      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white ${
        isUser ? 'bg-blue-500' : 'bg-green-500'
      }`}>
        {isUser ? 'U' : 'AI'}
      </div>

      <div className={`max-w-xl rounded-lg p-4 ${
        isUser
          ? 'bg-blue-100 text-gray-900'
          : 'bg-gray-100 text-gray-900 dark:bg-gray-800 dark:text-gray-100'
      }`}>
        {parts.map((part, idx) =>
          part.type === 'text' ? (
            <p key={idx} className="whitespace-pre-wrap text-sm leading-relaxed">
              {part.content}
            </p>
          ) : (
            <div key={idx} className="my-3 rounded bg-gray-200 dark:bg-gray-900 overflow-hidden">
              <div className="flex justify-between items-center bg-gray-300 dark:bg-gray-700 px-3 py-2">
                <span className="text-xs font-mono font-semibold">{part.language}</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => copyToClipboard(part.content)}
                    className="p-1 hover:bg-gray-400 dark:hover:bg-gray-600 rounded transition"
                    title="Copy code"
                  >
                    <Copy size={16} />
                  </button>
                  <button
                    onClick={() => downloadCode(part.content, part.language)}
                    className="p-1 hover:bg-gray-400 dark:hover:bg-gray-600 rounded transition"
                    title="Download code"
                  >
                    <Download size={16} />
                  </button>
                </div>
              </div>
              <pre className="p-3 overflow-x-auto">
                <code
                  ref={codeRef}
                  className={`language-${part.language}`}
                >
                  {part.content}
                </code>
              </pre>
            </div>
          )
        )}

        <div className="flex justify-between items-center mt-2 text-xs text-gray-500 dark:text-gray-400">
          <span>{formatDistanceToNow(new Date(message.createdAt), { addSuffix: true })}</span>
          <div className="flex gap-2">
            <button className="hover:text-green-500 transition">
              <ThumbsUp size={14} />
            </button>
            <button className="hover:text-red-500 transition">
              <ThumbsDown size={14} />
            </button>
            {isUser && (
              <button
                onClick={() => onDelete(message._id)}
                className="hover:text-red-500 transition"
              >
                Delete
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
