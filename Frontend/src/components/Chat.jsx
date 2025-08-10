import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import io from 'socket.io-client';
import Message from './Message.jsx';
import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const socket = io(API_URL);

const Chat = ({ user, onLogout }) => {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const messagesEndRef = useRef(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isMobileView, setIsMobileView] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleResize = () => {
      setIsMobileView(window.innerWidth <= 768);
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    axios.get(`${API_URL}/api/users`)
      .then(res => setUsers(res.data))
      .catch(err => console.error(err));
  }, []);

  useEffect(() => {
    if (selectedUser) {
      const room = [user.id, selectedUser._id].sort().join('_');
      socket.emit('joinRoom', room);
      axios.get(`${API_URL}/api/messages/${user.id}/${selectedUser._id}`)
        .then(res => setMessages(res.data))
        .catch(err => console.error(err));
    }
  }, [selectedUser, user]);

  useEffect(() => {
    socket.on('receiveMessage', (newMessage) => {
      setMessages((prevMessages) => [...prevMessages, newMessage]);
    });
    return () => socket.off('receiveMessage');
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (message.trim() && selectedUser) {
      const room = [user.id, selectedUser._id].sort().join('_');
      
      try {
        const messageData = {
          sender: user.id,
          receiver: selectedUser._id,
          content: message,
        };

        const res = await axios.post(`${API_URL}/api/messages`, messageData);
        
        socket.emit('sendMessage', { ...res.data, room });
        
        setMessage('');
      } catch (err) {
        console.error("Failed to send message:", err);
      }
    }
  };

  const handleLogout = () => {
    onLogout();
    navigate('/');
    window.location.reload(); 
  };

  const filteredUsers = users.filter(u =>
    u.username.toLowerCase().includes(searchTerm.toLowerCase()) && u._id !== user.id
  );

  const showUserList = !isMobileView || !selectedUser;
  const showChatArea = !isMobileView || selectedUser;

  return (
    <div className="flex w-full h-[95vh] max-w-7xl rounded-3xl shadow-2xl overflow-hidden bg-white border border-gray-100">
      {showUserList && (
        <div className="w-full md:w-80 lg:w-96 border-r border-gray-200 overflow-y-auto bg-white flex flex-col">
          {/* Header Section */}
          <div className="p-6 bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 text-white">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <img
                    src={user.avatar || `https://ui-avatars.com/api/?name=${user.username}&background=6366f1&color=fff&size=48`}
                    alt="user avatar"
                    className="w-12 h-12 rounded-full border-3 border-white/30 shadow-lg"
                  />
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white"></div>
                </div>
                <div>
                  <span className="font-bold text-lg">{user.username}</span>
                  <p className="text-white/80 text-sm">Online</p>
                </div>
              </div>
              <button 
                onClick={handleLogout} 
                className="bg-white/20 backdrop-blur-sm text-white px-4 py-2 rounded-xl hover:bg-white/30 transition-all duration-200 text-sm font-medium border border-white/20"
              >
                Logout
              </button>
            </div>
            
            {/* Search Section */}
            <div className="relative">
              <input
                type="text"
                placeholder="Search conversations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full p-3 pl-10 bg-white/20 backdrop-blur-sm border border-white/30 rounded-xl text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-white/50 focus:bg-white/30 transition-all duration-200"
              />
              <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-white/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m21 21-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
          
          {/* Contacts List */}
          <div className="flex-1 p-4">
            <h3 className="text-lg font-bold mb-4 text-gray-800 px-2">Messages</h3>
            <div className="space-y-2">
              {filteredUsers.map(u => (
                <div
                  key={u._id}
                  onClick={() => setSelectedUser(u)}
                  className={`cursor-pointer p-4 rounded-2xl transition-all duration-200 group ${
                    selectedUser?._id === u._id 
                      ? 'bg-gradient-to-r from-indigo-50 to-purple-50 border-2 border-indigo-200 shadow-lg' 
                      : 'hover:bg-gray-50 border-2 border-transparent hover:border-gray-100'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="relative flex-shrink-0">
                      <img
                        src={u.avatar || `https://ui-avatars.com/api/?name=${u.username}&background=random&size=48`}
                        alt="user avatar"
                        className="w-12 h-12 rounded-full border-2 border-gray-200 group-hover:border-indigo-300 transition-colors duration-200"
                      />
                      <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-400 rounded-full border-2 border-white"></div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className={`font-semibold text-base truncate ${
                        selectedUser?._id === u._id ? 'text-indigo-700' : 'text-gray-900'
                      }`}>
                        {u.username}
                      </h4>
                      <p className="text-sm text-gray-500 truncate">Available to chat</p>
                    </div>
                    {selectedUser?._id === u._id && (
                      <div className="flex-shrink-0">
                        <div className="w-2 h-2 bg-indigo-600 rounded-full"></div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {filteredUsers.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                  <svg className="mx-auto w-16 h-16 text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  <p className="text-lg font-medium">No users found</p>
                  <p className="text-sm">Try adjusting your search</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {showChatArea && (
        <div className="flex-1 flex flex-col bg-gray-50/50">
          {selectedUser && (
            <div className="bg-white border-b border-gray-200 p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  {isMobileView && (
                    <button 
                      onClick={() => setSelectedUser(null)} 
                      className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors duration-200"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                      </svg>
                    </button>
                  )}
                  <div className="relative">
                    <img
                      src={selectedUser.avatar || `https://ui-avatars.com/api/?name=${selectedUser.username}&background=random&size=48`}
                      alt="user avatar"
                      className="w-12 h-12 rounded-full border-2 border-gray-200"
                    />
                    <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-400 rounded-full border-2 border-white"></div>
                  </div>
                  <div>
                    <h4 className="font-bold text-xl text-gray-900">{selectedUser.username}</h4>
                    <p className="text-sm text-green-600 font-medium">Active now</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors duration-200">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                  </button>
                  <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors duration-200">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="flex-1 p-6 overflow-y-auto">
            <div className="space-y-4">
              {messages.map((msg, index) => (
                <Message key={index} message={msg} currentUserId={user.id} />
              ))}
            </div>
            <div ref={messagesEndRef} />
          </div>

          {selectedUser && (
            <div className="bg-white border-t border-gray-200 p-6">
              <form onSubmit={sendMessage} className="flex items-center space-x-4">
                <div className="flex-1 relative">
                  <input
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Type your message..."
                    className="w-full px-6 py-4 pr-12 bg-gray-100 border-0 rounded-3xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all duration-200 text-gray-800 placeholder-gray-500"
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 transition-colors duration-200"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                    </svg>
                  </button>
                </div>
                <button
                  type="submit"
                  disabled={!message.trim()}
                  className="w-14 h-14 flex items-center justify-center bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-full transition-all duration-200 hover:from-indigo-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                </button>
              </form>
            </div>
          )}

          {!selectedUser && (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
              <div className="w-32 h-32 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full flex items-center justify-center mb-8">
                <svg className="w-16 h-16 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">Welcome to Chat!</h3>
              <p className="text-gray-500 text-lg max-w-md">Select a conversation from the sidebar to start messaging with your contacts.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Chat;