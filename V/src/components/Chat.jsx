import React, { useState, useEffect, useRef } from 'react';
import { processMessage, getInitialGreeting } from '../utils/chatResponses';

const Chat = () => {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    // Add initial greeting
    setMessages([{
      text: getInitialGreeting(),
      sender: 'assistant',
      timestamp: new Date()
    }]);
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    // Add user message
    const userMessage = {
      text: inputMessage,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');

    // Process the message and get response
    const processedResponse = processMessage(inputMessage);
    
    // If we have a specific response, use it, otherwise use default mental health expert response
    const responseText = processedResponse || "I understand what you're sharing. Let's explore this together and find ways to support your mental well-being. Would you like to tell me more about what you're experiencing?";

    // Add assistant response
    setTimeout(() => {
      setMessages(prev => [...prev, {
        text: responseText,
        sender: 'assistant',
        timestamp: new Date()
      }]);
    }, 500); // Small delay to feel more natural
  };

  return (
    <div className="flex flex-col h-[400px] bg-gray-900 rounded-lg shadow-xl mx-4">
      <div className="flex-1 overflow-y-auto p-3 space-y-2 min-h-0">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[70%] rounded-lg p-2 ${
                message.sender === 'user'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-gray-800 text-gray-100'
              }`}
            >
              <p className="text-sm">{message.text}</p>
              <span className="text-[10px] opacity-50 mt-1 block">
                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="flex-shrink-0 border-t border-gray-800 bg-gray-900 p-2">
        <form onSubmit={handleSendMessage} className="flex space-x-2">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder="Type your message..."
            className="flex-1 bg-gray-800 text-sm text-white rounded-lg px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all duration-200"
          />
          <button
            type="submit"
            className="bg-emerald-600 text-white px-3 py-1.5 rounded-lg hover:bg-emerald-700 transition-colors duration-200 text-sm font-medium"
          >
            Send
          </button>
        </form>
        </div>
    </div>
  );
};

export default Chat; 