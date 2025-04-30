import { useEffect, useState, useRef } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import socket from '../services/socket';
import ChatHeader from '../components/ChatHeader';
import AddUserModal from '../components/AddUserModal';

const Chat = () => {
    const { id } = useParams();
    const { currentUser } = useAuth();
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [conversation, setConversation] = useState({});
    const messageEndRef = useRef(null);
    const location = useLocation();
    const isGroup = location.state?.isGroup;
    const chatName = location.state?.chatName;
    const [showAddUserModal, setShowAddUserModal] = useState(false);

    useEffect(() => {
        const fetchMessages = async () => {
            if (!id) return;
            let data = null;

            try {
                if (isGroup) {
                    data = {
                        type: "group",
                        groupId: id
                    }
                } else {
                    data = {
                        type: "private",
                        senderId: currentUser.id,
                        receiverId: id
                    }
                }
                setLoading(true);
                const msgResponse = await api.post(`/chat/getMessages`, data);
                setMessages(msgResponse.data || []);
                setConversation({ id, isGroup, chatName })
                setLoading(false);
            } catch (error) {
                console.error('Error fetching messages:', error);
                setLoading(false);
            }
        };

        fetchMessages();
    }, [id]);

    useEffect(() => {
        messageEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    useEffect(() => {
        if (!socket || !id) return;

        const roomId = isGroup ? id : [currentUser.id, id].sort().join('_'); // same helper function as backend!

        socket.emit('join-private-room', { roomId });

    }, [socket, id]);

    useEffect(() => {
        if (!socket) return;

        const handleReceiveMessage = (data) => {
            console.log('Received message:', data);
            setMessages(prevMessages => [...prevMessages, data]);
        };

        socket.on('receiveMessage', handleReceiveMessage);

        return () => {
            socket.off('receiveMessage', handleReceiveMessage);
        };
    }, [socket]);

    const handleSendMessage = async (e) => {
        e.preventDefault();

        if (!newMessage.trim()) return;

        try {
            socket.emit('sendMessage', {
                message: newMessage.trim(),
                senderId: currentUser.id,
                receiverId: id,
                isGroup: isGroup
            });

            setNewMessage(''); // Clear the input after sending

        } catch (error) {
            console.error('Error sending message:', error);
            // alert('Failed to send message. Please try again.');
        }
    };

    const handleAddUserToGroup = async (groupId, userIds) => {

        try {
            const res = await api.post('/group/join-group', { groupId, userIds })

            if (res.data.success) {
                socket.emit('join-group', groupId); // Join room after join success
            }

            // You might want to add a system message to the chat
            const systemMessage = {
                _id: 'system-' + Date.now(),
                message: `Users added to the conversation`,
                system: true,
                sentAt: new Date.now()
            };

            setMessages(prev => [...prev, systemMessage]);
        } catch (error) {
            console.error('Error adding users to group:', error);
            // alert('Failed to add users to the conversation');
        }
    }
    const removeFromGroup = async (groupId, userIds, adminId) => {
        try {
            const res = await api.post('/group/leave-group', {
                groupId,
                userIds: [userIds],
                requestingUserId: adminId,
            });
            console.log('response:', res.data.message);
            
            if (res.data.success) {
                socket.emit('leave-group', groupId); // Join room after join success
            }

            const removeMessage = {
                _id: 'system-' + Date(),
                message: res.message,
                system: true,
                sentAt: Date()
            };

            setMessages(prev => [...prev, removeMessage]);

        } catch (error) {
            console.error('Error removing users from group:', error);
        }
    }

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
            {/* <div className="bg-white px-4 py-3 border-b border-gray-200">
                {loading ? (
                    <div className="h-6 w-32 bg-gray-200 rounded animate-pulse"></div>
                ) : (
                    <h2 className="text-lg font-medium text-gray-800">
                        {conversation?.name || 'Chat'}
                    </h2>
                )}
            </div> */}
            <ChatHeader
                loading={loading}
                conversation={conversation}
                currentUser={currentUser}
                onAddUserToGroup={() => setShowAddUserModal(true)}
                onLeaveGroup={removeFromGroup}
            />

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
                            key={message._id}
                            className={`flex ${message.senderId === currentUser.id ? 'justify-end' : 'items-start'}`}
                        >
                            {message.senderId !== currentUser.id && (
                                <div className="w-8 h-8 bg-gray-300 rounded-full"></div>
                            )}

                            <div
                                className={`mx-2 px-4 py-2 rounded-lg max-w-xs sm:max-w-md break-words ${message.senderId === currentUser.id
                                    ? 'bg-blue-500 text-white'
                                    : 'bg-gray-200 text-gray-800'
                                    }`}
                            >
                                {message.message}
                                <div className={`text-xs mt-1 ${message.senderId === currentUser.id ? 'text-blue-100' : 'text-gray-500'
                                    }`}>
                                    {new Date(message.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </div>
                            </div>

                            {message.senderId === currentUser.id && (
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
                <AddUserModal
                    isOpen={showAddUserModal}
                    onClose={() => setShowAddUserModal(false)}
                    onAddUser={handleAddUserToGroup}
                    conversationId={id}
                />
            </div>
        </div>
    );
};

export default Chat;