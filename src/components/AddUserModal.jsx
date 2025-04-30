import { useState, useEffect } from 'react';
import api from '../services/api';

const AddUserModal = ({ isOpen, onClose, onAddUser, conversationId }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedUsers, setSelectedUsers] = useState([]);

    useEffect(() => {
        if (!isOpen) {
            setSearchTerm(''); // Reset search term when modal is closed
            setUsers([]); // Clear users when modal is closed
            setSelectedUsers([]); // Clear selected users when modal is closed
            return
        };

        const fetchUsers = async () => {
            try {
                setLoading(true);
                // Replace with your actual API endpoint
                const response = await api.post('/users/search', {
                    earchTerm: searchTerm.trim()
                });
                // const data = await response.json();
                setUsers(response.data.users || []);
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
    }, [searchTerm, isOpen]);

    const toggleUserSelection = (user) => {
        if (selectedUsers.some(u => u._id === user._id)) {
            setSelectedUsers(selectedUsers.filter(u => u._id !== user._id));
        } else {
            setSelectedUsers([...selectedUsers, user]);
        }
    };

    const handleSubmit = () => {
        onAddUser(conversationId, selectedUsers.map(user => user._id));

        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/75 bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg w-full max-w-md p-6">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-medium text-gray-900">Add people to chat</h3>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-500"
                    >
                        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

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
                                                            {user.username.charAt(0)}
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
            </div>
        </div>
    );
}

export default AddUserModal