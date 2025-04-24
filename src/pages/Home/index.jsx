// Chat.jsx
import React, { useEffect, useState } from 'react';
import { useSocket } from '../../context/SocketContext';

const Home = ({ currentUser, currentRoom }) => {
  const socket = useSocket();

  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState("");

  useEffect(() => {
    socket.on('receiveDirectMessage', (data) => {
      console.log('Private message:', data);
      setMessages((prev) => [...prev, data]);

    });

    socket.on('receiveGroupMessage', (data) => {
      console.log('Group message:', data);
      setMessages((prev) => [...prev, data]);

    });

    return () => {
      socket.off('receiveDirectMessage');
      socket.off('receiveGroupMessage');
    };
  }, []);

  const handleSendMessage = () => {
    if (messageInput.trim() !== "") {
      const messageData = {
        senderId: currentUser._id,
        receiverId: currentRoom, // for groups, receiverId is groupId
        message: messageInput,
        isGroup: true // or false depending on the chat type
      };

      socket.emit("sendMessage", messageData); // Send to server
      setMessages((prev) => [...prev, { ...messageData, sentAt: new Date() }]); // Optimistic UI update
      setMessageInput("");
    }
  };

  return (
    <div>
      <div className="chat-box">
        {messages.map((msg, i) => (
          <div key={i}>
            <strong>{msg.senderId}:</strong> {msg.message}
          </div>
        ))}
      </div>

      <input
        type="text"
        value={messageInput}
        onChange={(e) => setMessageInput(e.target.value)}
        placeholder="Type a message"
      />
      <button onClick={handleSendMessage}>Send</button>
    </div>
  );
};

export default Home;
