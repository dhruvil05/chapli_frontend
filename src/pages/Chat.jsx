import { useEffect, useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const Chat = () => {
    const { id } = useParams();
    const { currentUser } = useAuth();
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [conversation, setConversation] = useState(null);
    const messageEndRef = useRef(null);

    useEffect(() => {
        const fetchMessages = async () => {
            if (!id) return;

            try {
                setLoading(true);

                // Fetch conversation details
                const convResponse = await api.get(`/conversations/${id}`);
                setConversation(convResponse.data.data);

                // Fetch messages
                const msgResponse = await api.get(`/conversations/${id}/messages`);
                setMessages(msgResponse.data.data || []);

                setLoading(false);
            } catch (error) {
                console.error('Error fetching messages:', error);
                setLoading(false);
            }
        };

        fetchMessages();
    }, [id]);

    useEffect(() => {
        // Scroll to bottom on new messages
        messageEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSendMessage = async (e) => {
        e.preventDefault();

        if (!newMessage.trim()) return;

        try {
            const response = await api.post(`/conversations/${id}/messages`, {
                content: newMessage.trim()
            });

            // Add new message to the list
            setMessages([...messages, response.data.data]);
            setNewMessage('');
        } catch (error) {
            console.error('Error sending message:', error);
            alert('Failed to send message. Please try again.');
        }
    };

    if (!id) {
        return (
            <div className="h-full flex items-center justify-center text-gray-500">
                Select a conversation or start a new chat
            </div>
        );
    }

    return (
        <div className="h-full flex flex-col">
            {/* Chat header */}
            <div className="bg-white px-4 py-3 border-b border-gray-200">
                {loading ? (
                    <div className="h-6 w-32 bg-gray-200 rounded animate-pulse"></div>
                ) : (
                    <h2 className="text-lg font-medium text-gray-800">
                        {conversation?.name || 'Chat'}
                    </h2>
                )}
            </div>

            {/* Messages area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {loading ? (
                    Array(3).fill().map((_, i) => (
                        <div key={i} className="flex items-start animate-pulse">
                            <div className="w-8 h-8 rounded-full bg-gray-200"></div>
                            <div className="ml-3 bg-gray-200 rounded-lg p-3 w-3/4 h-12"></div>
                        </div>
                    ))
                ) : messages.length === 0 ? (
                    <div className="text-center text-gray-500 py-8">
                        No messages yet. Start the conversation!
                    </div>
                ) : (
                    messages.map((message) => (
                        <div
                            key={message.id}
                            className={`flex ${message.userId === currentUser.id ? 'justify-end' : 'items-start'}`}
                        >
                            {message.userId !== currentUser.id && (
                                <div className="w-8 h-8 bg-gray-300 rounded-full"></div>
                            )}

                            <div
                                className={`mx-2 px-4 py-2 rounded-lg max-w-xs sm:max-w-md break-words ${message.userId === currentUser.id
                                        ? 'bg-blue-500 text-white'
                                        : 'bg-gray-200 text-gray-800'
                                    }`}
                            >
                                {message.content}
                                <div className={`text-xs mt-1 ${message.userId === currentUser.id ? 'text-blue-100' : 'text-gray-500'
                                    }`}>
                                    {new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </div>
                            </div>

                            {message.userId === currentUser.id && (
                                <div className="w-8 h-8 bg-blue-300 rounded-full"></div>
                            )}
                        </div>
                    ))
                )}
                <div ref={messageEndRef} />
            </div>

            {/* Message input */}
            <div className="bg-white border-t border-gray-200 p-4">
                <form onSubmit={handleSendMessage} className="flex">
                    <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        className="flex-1 rounded-l-md border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Type a message..."
                    />
                    <button
                        type="submit"
                        className="bg-blue-500 text-white px-4 py-2 rounded-r-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        Send
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Chat;