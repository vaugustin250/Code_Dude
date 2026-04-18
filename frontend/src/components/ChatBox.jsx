import React, { useState, useRef, useEffect } from 'react';
import { Send, Paperclip, Loader } from 'lucide-react';
import MessageBubble from './MessageBubble';
import api from '../utils/api';

const ChatBox = ({ projectId, messages, setMessages, loading, setLoading }) => {
  const [input, setInput] = useState('');
  const [codeMode, setCodeMode] = useState(false);
  const [codeLanguage, setCodeLanguage] = useState('javascript');
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!input.trim() || !projectId) return;

    const userMessage = input;
    setInput('');

    try {
      setLoading(true);

      const payload = {
        projectId,
        message: userMessage,
        codeSnippet: codeMode
          ? {
              language: codeLanguage,
              code: userMessage,
            }
          : null,
      };

      const response = await api.post('/chat/send', payload);

      setMessages((prev) => [
        ...prev,
        response.data.userMessage,
        response.data.aiMessage,
      ]);

      setCodeMode(false);
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteMessage = async (messageId) => {
    try {
      await api.delete(`/chat/message/${messageId}`);
      setMessages((prev) => prev.filter((msg) => msg._id !== messageId));
    } catch (error) {
      console.error('Error deleting message:', error);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex flex-col h-screen bg-white dark:bg-gray-950">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.length === 0 ? (
          <div className="h-full flex items-center justify-center">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                Welcome to CodeBuddy! 🚀
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Start a conversation to get coding help, explanations, and guidance.
              </p>
            </div>
          </div>
        ) : (
          messages.map((message) => (
            <MessageBubble
              key={message._id}
              message={message}
              onDelete={handleDeleteMessage}
            />
          ))
        )}
        {loading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full flex items-center justify-center bg-green-500 text-white text-xs font-bold">
              AI
            </div>
            <div className="max-w-xl rounded-lg p-4 bg-gray-100 dark:bg-gray-800">
              <div className="flex gap-2 items-center">
                <Loader size={20} className="animate-spin" />
                <span className="text-sm">Thinking...</span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="border-t border-gray-200 dark:border-gray-700 p-6 bg-white dark:bg-gray-950">
        {codeMode && (
          <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900 rounded-lg flex justify-between items-center">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-blue-900 dark:text-blue-100">Code Mode:</span>
              <select
                value={codeLanguage}
                onChange={(e) => setCodeLanguage(e.target.value)}
                className="text-sm px-2 py-1 rounded bg-white dark:bg-gray-800 border border-blue-300 dark:border-blue-600 text-gray-900 dark:text-gray-100"
              >
                <option value="javascript">JavaScript</option>
                <option value="python">Python</option>
                <option value="java">Java</option>
                <option value="c">C</option>
                <option value="cpp">C++</option>
                <option value="html">HTML/CSS</option>
              </select>
            </div>
            <button
              onClick={() => setCodeMode(false)}
              className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
            >
              Exit
            </button>
          </div>
        )}

        <div className="flex gap-3">
          <div className="flex-1">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask me anything about coding... Type your question or code"
              rows={3}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100"
            />
          </div>

          <div className="flex flex-col gap-2">
            <button
              onClick={() => setCodeMode(!codeMode)}
              className={`p-3 rounded-lg transition ${
                codeMode
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 dark:bg-gray-800 text-gray-900 dark:text-gray-100 hover:bg-gray-300 dark:hover:bg-gray-700'
              }`}
              title="Code mode"
            >
              <Paperclip size={20} />
            </button>

            <button
              onClick={handleSendMessage}
              disabled={loading || !input.trim()}
              className="p-3 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              {loading ? (
                <Loader size={20} className="animate-spin" />
              ) : (
                <Send size={20} />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatBox;
