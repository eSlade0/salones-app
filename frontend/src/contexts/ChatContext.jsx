import { createContext, useContext, useState } from 'react';

const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
  const [chatState, setChatState] = useState({
    shouldOpen: false,
    salonId: null,
    initialMessage: null,
  });

  const openChat = (salonId, initialMessage = null) => {
    setChatState({
      shouldOpen: true,
      salonId,
      initialMessage,
    });
  };

  const closeChat = () => {
    setChatState({
      shouldOpen: false,
      salonId: null,
      initialMessage: null,
    });
  };

  const resetChatState = () => {
    setChatState(prev => ({
      ...prev,
      shouldOpen: false,
    }));
  };

  return (
    <ChatContext.Provider value={{ chatState, openChat, closeChat, resetChatState }}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
};
