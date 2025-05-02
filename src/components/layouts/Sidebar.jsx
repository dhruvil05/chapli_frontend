import { NavLink } from 'react-router-dom';
import { useEffect, useState } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import socket from '../../services/socket';

const Sidebar = ({ isOpen, closeSidebar }) => {
    const [conversations, setConversations] = useState([]);
    const [loading, setLoading] = useState(true);
    const { currentUser } = useAuth();

    const fetchConversations = async () => {
        try {
            const response = await api.get('/chat/chat-list');
            setConversations(response.data || []);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching conversations:', error);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchConversations();
    }, [location.pathname]);
    console.log('conversation', conversations);

    useEffect(() => {
        const events = ["receiveMessage", "join-room", "user-join", "group-updated"];


        const handleUpdate = (data) => {
            fetchConversations();
        };

        events.forEach(event => {
            socket.on(event, handleUpdate);
        });

        return () => {
            events.forEach(event => {
                socket.off(event, handleUpdate);
            });
        };
    }, []);

    return (
        <>
            {/* Mobile sidebar backdrop */}
            {isOpen && (
                <div
                    className="md:hidden fixed inset-0 z-20 bg-black/75 bg-opacity-50 transition-opacity"
                    onClick={closeSidebar}
                ></div>
            )}

            {/* Sidebar */}
            <aside
                className={`
          ${isOpen ? 'translate-x-0' : '-translate-x-full'} 
          md:translate-x-0 fixed md:static inset-y-0 left-0 z-30 w-64 bg-white border-r border-gray-200
          transform transition-transform duration-300 ease-in-out flex flex-col
        `}
            >
                {/* Sidebar header */}
                <div className="px-4 py-5 border-b border-gray-200 flex items-center justify-between">
                    <h2 className="text-lg font-medium text-gray-800">Conversations</h2>
                    <button
                        className="md:hidden rounded p-1 text-gray-500 hover:bg-gray-100"
                        onClick={closeSidebar}
                    >
                        <svg className="h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Sidebar navigation */}
                <nav className="flex-1 overflow-y-auto py-4">
                    {loading ? (
                        <div className="px-4 py-2 text-sm text-gray-600">Loading conversations...</div>
                    ) : conversations.length === 0 ? (
                        <div className="px-4 py-2 text-sm text-gray-600">No conversations yet</div>
                    ) : (
                        <ul className="space-y-1">
                            {conversations
                                .filter(conversation => conversation._id !== currentUser.id)
                                .map((conversation) => (
                                    <li key={conversation._id}>
                                        <NavLink
                                            to={`/chats/${conversation._id}`}
                                            state={{ isGroup: conversation.isGroup, chatName: conversation.groupName ?? conversation.username }}
                                            className={({ isActive }) => `
                      block px-4 py-2 text-sm font-medium 
                      ${isActive
                                                    ? 'bg-blue-50 text-blue-700'
                                                    : 'text-gray-700 hover:bg-gray-100'}
                    `}
                                            onClick={() => closeSidebar()}
                                        >
                                            <div className="flex items-center">
                                                <div className="w-8 h-8 bg-gray-300 rounded-full flex-shrink-0"></div>
                                                <div className="ml-3 flex-1 overflow-hidden">
                                                    <p className="truncate">{conversation.isGroup ? conversation.groupName : conversation.username || "No name"}</p>
                                                    <p className="text-xs text-gray-500 truncate">
                                                        {conversation.lastMessage || 'No messages yet'}
                                                    </p>
                                                </div>
                                            </div>
                                        </NavLink>
                                    </li>
                                ))}
                        </ul>
                    )}
                </nav>

                {/* New chat button */}
                <div className="p-4 border-t border-gray-200">
                    <NavLink
                        to="/new-chat"
                        className="block w-full py-2 px-4 rounded-md bg-blue-500 text-white text-center font-medium hover:bg-blue-600"
                        onClick={() => closeSidebar()}
                    >
                        New Group
                    </NavLink>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;