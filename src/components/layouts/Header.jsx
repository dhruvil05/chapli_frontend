import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Header = ({ toggleSidebar }) => {
    const { currentUser, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        const res = await logout();
        if (res.success) {
            navigate('/login');
        }
    };

    return (
        <header className="bg-white border-b border-gray-200 z-10">
            <div className="px-4 py-3 flex items-center justify-between">
                {/* Mobile menu button */}
                <button
                    className="md:hidden rounded-md p-2 inline-flex items-center justify-center text-gray-500 hover:bg-gray-100 focus:outline-none"
                    onClick={toggleSidebar}
                >
                    <svg className="h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                </button>

                {/* Logo */}
                <div className="flex items-center">
                    <Link to="/"><span className="text-xl font-semibold text-gray-800">Chapli</span></Link>
                </div>

                {/* User menu */}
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
            </div>
        </header>
    );
};

export default Header;