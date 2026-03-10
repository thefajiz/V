import React from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import fatoomImg from '../assets/fatoom.png';

const ChatBubble = ({ message, isUser, timestamp }) => {
  const variants = {
    initial: { 
      opacity: 0,
      y: 20,
      scale: 0.95
    },
    animate: { 
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.3,
        ease: "easeOut"
      }
    }
  };

  return (
    <motion.div
      initial="initial"
      animate="animate"
      variants={variants}
      className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      <div
        className={`max-w-[80%] rounded-2xl px-3 py-2 shadow-sm text-sm transition-all duration-150
          ${isUser
            ? 'bg-phthalo-green text-white rounded-br-md shadow-md'
            : 'bg-gray-100 dark:bg-chat-background-dark text-gray-900 dark:text-gray-100 rounded-bl-md border border-gray-200 dark:border-gray-700'}
        `}
      >
        <p className="text-[0.97rem] leading-snug break-words">
          {typeof message.text === 'string' && message.text.includes('[FatoomAvatar]') ? (
            (() => {
              // Remove [FatoomAvatar] and any (Fatoom's Avatar) or similar text
              let cleaned = message.text.replace('[FatoomAvatar]', '').replace(/\(Fatoom'?s? Avatar\)\s*/i, '').trim();
              return (
                <>
                  <img
                    src={fatoomImg}
                    alt="Fatoom Avatar"
                    style={{ width: 32, height: 32, borderRadius: '50%', display: 'inline-block', verticalAlign: 'middle', marginRight: 8 }}
                  />
                  {cleaned}
                </>
              );
            })()
          ) : (
            message.text
          )}
        </p>
        {timestamp && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className={`text-xs mt-1 ${
              isUser ? 'text-white/70' : 'text-gray-500 dark:text-gray-400'
            }`}
          >
            {format(new Date(timestamp), 'h:mm a')}
          </motion.p>
        )}
      </div>
    </motion.div>
  );
};

export default ChatBubble; 