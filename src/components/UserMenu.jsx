import React from 'react'
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const UserMenu = () => {
    const { currentUser, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        const res = await logout();
        if (res.success) {
            navigate('/login');
        }
    };

    return (
        <div className="flex items-center space-x-4">
            <div className="hidden md:flex items-center">
                <span className="text-sm text-gray-700 mr-2">
                    {currentUser?.name || 'User'}
                </span>
            </div>

            <div className="relative">
                <button
                    className="flex text-sm rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                    onClick={handleLogout}
                >
                    <span className="p-2 bg-blue-500 text-white rounded-md text-sm">Logout</span>
                </button>
            </div>
        </div>
    )
}

export default UserMenu