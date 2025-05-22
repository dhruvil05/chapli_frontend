import { useEffect, useState, useRef } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import socket from '../services/socket';
import ChatHeader from '../components/ChatHeader';
import AddUserModal from '../components/AddUserModal';
import MessageInput from '../components/MessageInput';
import Message from '../components/Message';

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
    const navigate = useNavigate();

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
                const msgResponse = await api.post(`/chat/messages`, data);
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

        const roomId = isGroup ? id : [currentUser.id, id].sort().join('_');

        socket.emit('join-private-room', { roomId });

    }, [socket, id]);
    // console.log('granted:', Notification.permission);

    useEffect(() => {
        if (!socket) return;

        const handleReceiveMessage = (data) => {
            console.log('Received message:', data);
            setMessages(prevMessages => [...prevMessages, data]);
            if (data.senderId !== currentUser.id) {
                // Check if Notification API is supported by the browser
                if ('Notification' in window) {
                    // Check if permission is not granted
                    if (Notification.permission === 'default') {
                        Notification.requestPermission().then(permission => {
                            if (permission === 'granted') {
                                showNotification(data);
                            }
                        });
                    } else if (Notification.permission === 'granted') {
                        showNotification(data);
                    }
                }
            }
        };

        socket.on('receiveMessage', handleReceiveMessage);

        return () => {
            socket.off('receiveMessage', handleReceiveMessage);
        };
    }, [socket, currentUser.id]);

    const showNotification = (messageData) => {
        // Check if the current chat ID matches the sender ID (for private chat)
        // or if it's a group chat (meaning we are in that particular group)
        // If the user is already in the conversation, don't show a notification
        // because they are already seeing the message.
        if (
            (conversation.isGroup && conversation.id === messageData.receiverId) ||
            (!conversation.isGroup && (conversation.id === messageData.senderId || conversation.id === messageData.receiverId))
        ) {
            return; // User is already in the active chat, no need for notification
        }

        const title = messageData.isGroup
            ? `New Message in ${messageData.groupName || 'Group Chat'}`
            : `New Message from ${messageData.senderName || 'Unknown User'}`;

        const options = {
            body: messageData.message,
            icon: '/logo192.png',
            tag: messageData._id ? String(messageData._id) : `notification-<span class="math-inline">\{Date\.now\(\)\}\-</span>{Math.random()}`, 
            renotify: true
        };

        const notification = new Notification(title, options);

        // Optional: Add an event listener to focus the tab when the notification is clicked
        notification.onclick = () => {
            window.focus();
            // You might also want to navigate to the specific chat when clicked
            // Example: navigate(`/chat/${messageData.senderId || messageData.receiverId}`);
            // This requires careful handling of routing based on whether it's a group or private chat.
            navigate(`/chats/${messageData.senderId || messageData.receiverId}`)
            notification.close(); 
        };

        // Optional: Auto-close the notification after a few seconds
        setTimeout(() => {
            notification.close();
        }, 5000);
    };
    useEffect(() => {
        if (!('Notification' in window)) {
            console.warn('This browser does not support desktop notification');
        } else if (Notification.permission === 'default') {
            // You might want to delay this or trigger it based on user interaction
            // For example, on a button click for 'Enable Notifications'
            Notification.requestPermission();
        }
    }, []);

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

            setNewMessage('');

        } catch (error) {
            console.error('Error sending message:', error);
        }
    };

    const handleAddUserToGroup = async (groupId, userIds) => {

        try {
            const res = await api.post('/group/join-group', { groupId, userIds })
            const roomId = groupId;
            if (res.data.success) {
                socket.emit('added-to-group', { roomId });
            }

            const systemMessage = {
                _id: 'system-' + Date.now(),
                message: `Users added to the conversation`,
                system: true,
                sentAt: new Date
            };

            setMessages(prev => [...prev, systemMessage]);
        } catch (error) {
            console.error('Error adding users to group:', error);
        }
    }

    const removeFromGroup = async (groupId, userIds, adminId) => {
        try {
            const res = await api.post('/group/leave-group', {
                groupId,
                userIds: [userIds]
            });
            console.log('response:', res.data.message);

            if (res.data.success) {
                socket.emit('leave-group', { groupId });
                navigate('/chats');

            }

            const removeMessage = {
                _id: 'system-' + Date(),
                message: res.data.message,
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
                        <Message key={message._id} message={message} currentUser={currentUser} />
                    ))
                )}
                <div ref={messageEndRef} />
            </div>

            {/* Message input */}
            <div className="bg-white border-t border-gray-200 p-4">

                <MessageInput
                    newMessage={newMessage}
                    setNewMessage={setNewMessage}
                    handleSendMessage={handleSendMessage}
                />

                <AddUserModal
                    isOpen={showAddUserModal}
                    currentUser={currentUser}
                    onClose={() => setShowAddUserModal(false)}
                    onAddUser={handleAddUserToGroup}
                    conversationId={id}
                />
            </div>
        </div>
    );
};

export default Chat;