import React, { useEffect, useRef, useState } from 'react'

const ChatHeader = ({ loading, conversation, currentUser, onAddUserToGroup, onLeaveGroup }) => {
    const [menuOpen, setMenuOpen] = useState(false)
    const menuRef = useRef(null)

    // Close menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setMenuOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleAddUser = () => {
        onAddUserToGroup(conversation.id);
        setMenuOpen(false);
    };

    const handleLeaveGroup = () => {
        // Implement leave group logic
        onLeaveGroup(conversation.id, currentUser.id, currentUser.id);
        setMenuOpen(false);
    };

    return (
        <div className="bg-white px-4 py-3 border-b border-gray-200 flex justify-between items-center">
            {loading ? (
                <div className="h-6 w-32 bg-gray-200 rounded animate-pulse"></div>
            ) : (
                <h2 className="text-lg font-medium text-gray-800">
                    {conversation?.chatName || 'Chat'}
                </h2>
            )}

            {!loading && (
                <div className="relative" ref={menuRef}>
                    <button
                        className="p-1 rounded-full hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-200"
                        onClick={() => setMenuOpen(!menuOpen)}
                        aria-label="Chat options"
                    >
                        <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"></path>
                        </svg>
                    </button>

                    {menuOpen && (
                        <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg z-10 border border-gray-200">
                            <ul className="py-1">

                                {conversation.isGroup && (<li>
                                    <button
                                        className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left flex items-center"
                                        onClick={handleAddUser}
                                    >
                                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"></path>
                                        </svg>
                                        Add people to chat
                                    </button>
                                </li>)}
                                <li>
                                    <button
                                        className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left flex items-center"
                                    >
                                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                        </svg>
                                        Chat information
                                    </button>
                                </li>
                                {conversation.isGroup && (<li>
                                    <button
                                        className="px-4 py-2 text-sm text-red-600 hover:bg-gray-100 w-full text-left flex items-center"
                                        onClick={handleLeaveGroup}
                                    >
                                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                                        </svg>
                                        Leave conversation
                                    </button>
                                </li>)}
                            </ul>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export default ChatHeader