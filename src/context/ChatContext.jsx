// src/contexts/ChatContext.jsx
import { createContext, useContext, useEffect, useState } from "react";
import { useSocket } from "./SocketContext";

const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
    const socket = useSocket();
    const [messages, setMessages] = useState([]);

    useEffect(() => {
        if (!socket) return;

        socket.on("receiveMessage", (data) => {
            setMessages((prev) => [...prev, data]);
        });

        return () => {
            socket.off("receiveMessage");
        };
    }, [socket]);

    const sendMessage = (messageData) => {
        socket?.emit("sendMessage", messageData);
        setMessages((prev) => [...prev, messageData]); // Optional optimistic UI
    };

    return (
        <ChatContext.Provider value={{ messages, sendMessage }}>
            {children}
        </ChatContext.Provider>
    );
};

export const useChat = () => useContext(ChatContext);
