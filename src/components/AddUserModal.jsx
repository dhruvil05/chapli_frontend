import { useState, useEffect } from 'react';
import api from '../services/api';
import socket from '../services/socket';

const AddUserModal = ({ isOpen, currentUser, onClose, onAddUser, conversationId }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedUsers, setSelectedUsers] = useState([]);
    const [existingMembers, setExistingMembers] = useState([]);
    const [activeTab, setActiveTab] = useState('add'); // 'add' or 'view'
    const [loadingMembers, setLoadingMembers] = useState(false);

    // Fetch existing members when modal opens
    useEffect(() => {
        if (isOpen) {
            fetchExistingMembers();
        }
    }, [isOpen, conversationId]);

    // Fetch users based on search term
    useEffect(() => {
        if (!isOpen) {
            setSearchTerm('');
            setUsers([]);
            setSelectedUsers([]);
            return;
        }

        const fetchUsers = async () => {
            try {
                setLoading(true);
                const response = await api.post('/users/search', {
                    searchTerm: searchTerm.trim() // Fixed typo in searchTerm
                });

                // Filter out users who are already members
                const memberIds = new Set(existingMembers.map(member => member._id));
                const filteredUsers = (response.data.users || []).filter(
                    user => !memberIds.has(user._id)
                );

                setUsers(filteredUsers);
            } catch (error) {
                console.error('Error fetching users:', error);
            } finally {
                setLoading(false);
            }
        };

        const timer = setTimeout(() => {
            if (searchTerm) fetchUsers();
        }, 300);

        return () => clearTimeout(timer);
    }, [searchTerm, isOpen, existingMembers]);

    // Fetch existing members of the conversation
    const fetchExistingMembers = async () => {
        if (!conversationId) return;

        try {
            setLoadingMembers(true);
            const response = await api.get(`/group/members/${conversationId}`);
            setExistingMembers(response.data || []);
        } catch (error) {
            console.error('Error fetching conversation members:', error);
        } finally {
            setLoadingMembers(false);
        }
    };

    const toggleUserSelection = (user) => {
        if (selectedUsers.some(u => u._id === user._id)) {
            setSelectedUsers(selectedUsers.filter(u => u._id !== user._id));
        } else {
            setSelectedUsers([...selectedUsers, user]);
        }
    };

    const handleSubmit = async () => {
        try {
            await onAddUser(conversationId, selectedUsers.map(user => user._id));
            // Refresh the members list after adding new users
            await fetchExistingMembers();
            // Reset selection and switch to view tab
            setSelectedUsers([]);
            setActiveTab('view');
        } catch (error) {
            console.error('Error adding users:', error);
        }
    };

    // Remove a member from the conversation
    const handleRemoveMember = async (memberId) => {
        try {
            await api.post(`/group/leave-group`, {
                groupId: conversationId,
                userIds: [memberId],

            }).then((data) => {
                console.log(data);
                if (data.data.success) {
                    socket.emit('leave-group', { groupId: conversationId, userId: memberId });
                }
            });

            // Update the members list
            setExistingMembers(existingMembers.filter(member => member._id !== memberId));
        } catch (error) {
            console.error('Error removing member:', error);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/75 bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg w-full max-w-md p-6">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-medium text-gray-900">
                        {activeTab === 'add' ? 'Add people to chat' : 'Chat members'}
                    </h3>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-500"
                    >
                        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-gray-200 mb-4">
                    <button
                        className={`px-4 py-2 font-medium ${activeTab === 'add'
                                ? 'text-blue-600 border-b-2 border-blue-600'
                                : 'text-gray-500 hover:text-gray-700'
                            }`}
                        onClick={() => setActiveTab('add')}
                    >
                        Add People
                    </button>
                    <button
                        className={`px-4 py-2 font-medium ${activeTab === 'view'
                                ? 'text-blue-600 border-b-2 border-blue-600'
                                : 'text-gray-500 hover:text-gray-700'
                            }`}
                        onClick={() => setActiveTab('view')}
                    >
                        View Members ({existingMembers.length})
                    </button>
                </div>

                {activeTab === 'add' ? (
                    <>
                        <div className="mb-4">
                            <input
                                type="text"
                                placeholder="Search for users..."
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>

                        {loading ? (
                            <div className="py-4 text-center">
                                <div className="inline-block animate-spin rounded-full h-6 w-6 border-2 border-gray-300 border-t-blue-600"></div>
                            </div>
                        ) : (
                            <div className="max-h-60 overflow-y-auto">
                                {users.length > 0 ? (
                                    <ul className="divide-y divide-gray-200">
                                        {users.map(user => (
                                            <li key={user._id} className="py-2">
                                                <button
                                                    className="w-full flex items-center px-2 py-1 hover:bg-gray-50 rounded-md"
                                                    onClick={() => toggleUserSelection(user)}
                                                >
                                                    <div className="flex-shrink-0">
                                                        {user.avatar ? (
                                                            <img src={user.avatar} alt={user.username} className="h-8 w-8 rounded-full" />
                                                        ) : (
                                                            <div className="h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center">
                                                                <span className="text-sm font-medium text-gray-600">
                                                                    {user.username.charAt(0).toUpperCase()}
                                                                </span>
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="ml-3 flex-1">
                                                        <span className="text-sm font-medium text-gray-900">{user.username}</span>
                                                    </div>
                                                    <div className="flex-shrink-0">
                                                        <input
                                                            type="checkbox"
                                                            className="h-4 w-4 text-blue-600 rounded focus:ring-blue-500"
                                                            checked={selectedUsers.some(u => u._id === user._id)}
                                                            onChange={() => { }} // Handled by the button click
                                                        />
                                                    </div>
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                ) : searchTerm ? (
                                    <p className="text-center text-gray-500 py-4">No users found</p>
                                ) : (
                                    <p className="text-center text-gray-500 py-4">Start typing to search for users</p>
                                )}
                            </div>
                        )}

                        <div className="mt-6 flex items-center justify-between">
                            <span className="text-sm text-gray-500">
                                {selectedUsers.length} {selectedUsers.length === 1 ? 'user' : 'users'} selected
                            </span>
                            <div className="flex gap-2">
                                <button
                                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
                                    onClick={onClose}
                                >
                                    Cancel
                                </button>
                                <button
                                    className={`px-4 py-2 rounded-md text-white ${selectedUsers.length > 0 ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-400 cursor-not-allowed'
                                        }`}
                                    onClick={handleSubmit}
                                    disabled={selectedUsers.length === 0}
                                >
                                    Add to chat
                                </button>
                            </div>
                        </div>
                    </>
                ) : (
                    // View members tab
                    <div className="max-h-72 overflow-y-auto">
                        {loadingMembers ? (
                            <div className="py-4 text-center">
                                <div className="inline-block animate-spin rounded-full h-6 w-6 border-2 border-gray-300 border-t-blue-600"></div>
                            </div>
                        ) : existingMembers.length > 0 ? (
                            <ul className="divide-y divide-gray-200">
                                {existingMembers.map(member => (
                                    <li key={member._id} className="py-2">
                                        <div className="flex items-center px-2 py-1">
                                            <div className="flex-shrink-0">
                                                {member.avatar ? (
                                                    <img src={member.avatar} alt={member.username} className="h-8 w-8 rounded-full" />
                                                ) : (
                                                    <div className="h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center">
                                                        <span className="text-sm font-medium text-gray-600">
                                                            {member.username.charAt(0).toUpperCase()}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                            <div className="ml-3 flex-1">
                                                <span className="text-sm font-medium text-gray-900">{member.username}</span>
                                                {member.isAdmin && (
                                                    <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                                                        Admin
                                                    </span>
                                                )}
                                            </div>
                                            {/* Only show remove button if current user has permission (admin) */}
                                            {/* You'll need to pass the current user info as a prop to check this properly */}
                                            <button
                                                className="text-red-500 hover:text-red-700"
                                                onClick={() => handleRemoveMember(member._id)}
                                            >
                                                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                            </button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-center text-gray-500 py-4">No members in this conversation</p>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default AddUserModal