import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const NewChat = () => {
    const [name, setName] = useState('');
    const [users, setUsers] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const [creating, setCreating] = useState(false);
    const [error, setError] = useState('');
    const { currentUser } = useAuth();
    const navigate = useNavigate();

    const validateForm = () => {
        setError('');

        if (!name) {
            setError('Group must have name');
            return false;
        }

        if (users.length === 0) {
            setError('Add at least one user to the group');
            return false;
        }

        return true;
    };

    const handleSearch = async () => {
        if (!searchTerm.trim()) return;

        setIsSearching(true);
        try {
            const response = await api.post(`/users/search`, {
                searchTerm: searchTerm.trim()
            });
            console.log('search:', response)
            setSearchResults(response.data.users || []);
        } catch (error) {
            console.error('Error searching users:', error);
            setError('Failed to search users. Please try again.');
        } finally {
            setIsSearching(false);
        }
    };

    const addUser = (user) => {
        if (!users.some(u => u._id === user._id)) {
            setUsers([...users, user]);
            setSearchResults([]);
            setSearchTerm('');
        }
    };

    const removeUser = (userId) => {
        setUsers(users.filter(user => user._id !== userId));
    };

    const handleCreateChat = async (e) => {
        e.preventDefault();
        console.log('submit form');

        if (!validateForm()) return;

        setCreating(true);
        const data = {
            name: name.trim() || undefined,
            members: users.map(user => user._id),
            adminId: currentUser.id
        }
        console.log(data);
        try {
            const response = await api.post('/group/add-group', data);
            console.log('create group:', response);

            setSearchTerm('')
            setName('')
            setUsers([])
            setCreating(false);

            // navigate(`/chats`);
        } catch (error) {
            console.error('Error creating conversation:', error);
            setError('Failed to create conversation. Please try again.');
            setCreating(false);
        }
    };

    return (
        <div className="max-w-md mx-auto py-8 px-4">
            <h1 className="text-2xl font-bold mb-6">Start a New Group</h1>
            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}
            <form onSubmit={handleCreateChat}>
                <div className="mb-6">
                    <label className="block text-gray-700 mb-2">Group Name</label>
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter a name for this group"
                    />
                </div>

                <div className="mb-6">
                    <label className="block text-gray-700 mb-2">Add Participants</label>

                    <div className="flex mb-2">
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="flex-1 px-4 py-2 border border-gray-300 rounded-l-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Search users by name or email"
                        />
                        <button
                            type="button"
                            onClick={handleSearch}
                            className="bg-gray-200 text-gray-800 px-4 py-2 rounded-r-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            disabled={isSearching}
                        >
                            {isSearching ? 'Searching...' : 'Search'}
                        </button>
                    </div>

                    {/* Search results */}
                    {searchResults.length > 0 && (
                        <div className="mb-4 border border-gray-200 rounded-md max-h-40 overflow-y-auto">
                            {searchResults.map(user => (
                                <div
                                    key={user._id}
                                    className="flex items-center justify-between p-2 hover:bg-gray-100 cursor-pointer"
                                    onClick={() => addUser(user)}
                                >
                                    <div className="flex items-center">
                                        <div className="w-8 h-8 bg-gray-300 rounded-full"></div>
                                        <div className="ml-2">
                                            <div className="text-sm font-medium">{user.name}</div>
                                            <div className="text-xs text-gray-500">{user.email}</div>
                                        </div>
                                    </div>
                                    <span className="text-blue-500 text-sm">Add</span>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Selected users */}
                    <div className="border border-gray-200 rounded-md p-2 min-h-24">
                        {users.length === 0 ? (
                            <div className="text-gray-500 text-sm p-2">No users selected</div>
                        ) : (
                            <div className="flex flex-wrap gap-2">
                                {users.map(user => (
                                    <div key={user._id} className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full flex items-center text-sm">
                                        <span>{user.username}</span>
                                        <button
                                            type="button"
                                            onClick={() => removeUser(user._id)}
                                            className="ml-1 text-blue-500 focus:outline-none"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                                            </svg>
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                <div className="flex gap-4">
                    <button
                        type="button"
                        onClick={() => navigate('/chats')}
                        className="flex-1 py-2 px-4 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="flex-1 py-2 px-4 bg-blue-500 text-white rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        // disabled={creating || users.length === 0}
                    >
                        {creating ? 'Creating...' : 'Create Group'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default NewChat;