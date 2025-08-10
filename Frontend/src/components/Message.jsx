import React from 'react';
import { format, isToday, isYesterday, formatDistanceToNow } from 'date-fns';

const Message = ({ message, currentUserId }) => {
  const isSender = message.sender === currentUserId;
  
  const formatMessageTime = (timestamp) => {
    if (!timestamp) return '';
    
    const messageDate = new Date(timestamp);
    const now = new Date();
    
    if (isToday(messageDate)) {
      return format(messageDate, 'h:mm a');
    } else if (isYesterday(messageDate)) {
      return `Yesterday ${format(messageDate, 'h:mm a')}`;
    } else if (now - messageDate < 7 * 24 * 60 * 60 * 1000) { // Within a week
      return format(messageDate, 'EEE h:mm a');
    } else {
      return format(messageDate, 'MMM d, h:mm a');
    }
  };

  const getRelativeTime = (timestamp) => {
    if (!timestamp) return '';
    const messageDate = new Date(timestamp);
    return formatDistanceToNow(messageDate, { addSuffix: true });
  };

  const messageTime = formatMessageTime(message.createdAt);
  const relativeTime = getRelativeTime(message.createdAt);

  return (
    <div className={`mb-6 flex ${isSender ? 'justify-end' : 'justify-start'} group`}>
      <div className={`flex items-end space-x-2 max-w-xs sm:max-w-md ${isSender ? 'flex-row-reverse space-x-reverse' : 'flex-row'}`}>
        {/* Avatar for received messages */}
        {!isSender && (
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-300 to-gray-400 flex items-center justify-center text-white text-xs font-bold mb-1">
            {message.senderName ? message.senderName.charAt(0).toUpperCase() : 'U'}
          </div>
        )}
        
        <div className="flex flex-col">
          {/* Message bubble */}
          <div
            className={`relative px-5 py-3 shadow-lg transition-all duration-200 group-hover:shadow-xl ${
              isSender
                ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-3xl rounded-br-lg ml-auto'
                : 'bg-white border border-gray-200 text-gray-800 rounded-3xl rounded-bl-lg'
            }`}
          >
            <p className="text-sm leading-relaxed break-words whitespace-pre-wrap">
              {message.content}
            </p>
            
            {/* Message status indicators for sent messages */}
            {isSender && (
              <div className="flex items-center justify-end mt-1 space-x-1">
                <span className="text-xs text-white/80">
                  {messageTime}
                </span>
                <div className="flex space-x-0.5">
                  {/* Double check marks for delivered/read status */}
                  <svg className="w-3 h-3 text-white/60" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <svg className="w-3 h-3 text-white/80 -ml-1" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
              </div>
            )}
          </div>
          
          {/* Timestamp for received messages */}
          {!isSender && (
            <div className="flex items-center mt-1 ml-1">
              <span className="text-xs text-gray-500">
                {messageTime}
              </span>
            </div>
          )}
          
          {/* Relative time tooltip (shows on hover) */}
          <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 mt-1">
            <span className={`text-xs text-gray-400 ${isSender ? 'text-right block' : 'text-left block ml-1'}`}>
              {relativeTime}
            </span>
          </div>
        </div>

        {/* Avatar for sent messages */}
        {isSender && (
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold mb-1">
            {message.senderName ? message.senderName.charAt(0).toUpperCase() : 'Y'}
          </div>
        )}
      </div>
    </div>
  );
};

export default Message;