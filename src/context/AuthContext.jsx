import { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [refreshToken, setRefreshToken] = useState(localStorage.getItem('rf_token'));
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    // Initialize auth state on component mount
    useEffect(() => {
        const initializeAuth = async () => {
            if (token) {
                try {
                    // Validate token and get user info
                    const response = await api.get('/auth/me', {
                        headers: { Authorization: `Bearer ${token}` }
                    });
                    setCurrentUser(response.data.data);
                    console.log('ini', currentUser);
                    
                } catch (error) {
                    console.error('Token validation failed:', error);
                    logout(); // Clear invalid token
                }
            }
            setLoading(false);
        };

        initializeAuth();
    }, [token]);

    // Set authorization header for all requests
    useEffect(() => {
        if (token) {
            api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        } else {
            delete api.defaults.headers.common['Authorization'];
        }
    }, [token]);

    const login = async (email, password) => {
        try {
            const response = await api.post('/auth/login', { email, password });
            const { accessToken, refreshToken, userId, username } = response.data.data;
            console.log(response);
            
            // Store token and user data
            localStorage.setItem('token', accessToken);
            localStorage.setItem('rf_token', refreshToken);
            setToken(token);
            setCurrentUser('user', JSON.stringify({
                id: userId,
                name: username,
                email: email
              }));

            return { success: true };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Login failed'
            };
        }
    };

    const register = async (userData) => {
        try {
            const response = await api.post('/auth/register', userData);
            const { accessToken, refreshToken, userId, username, email } = response.data.data;

            // Store token and user data
            localStorage.setItem('token', accessToken);
            localStorage.setItem('rf_token', refreshToken);
            setToken(token);
            setCurrentUser('user', JSON.stringify({
                id: userId,
                name: username,
                email
              }));
            return { success: true, data: response.data.data };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Registration failed'
            };
        }
    };

    const logout = async() => {
        try {
            console.log(localStorage.getItem('rf_token'));
            
            const response = await api.post('/auth/logout', {'refreshToken': localStorage.getItem('rf_token')});

            const { success, message } = response.data;

            // Remove token and user data
            if(success) {
                localStorage.removeItem('token');
                localStorage.removeItem('rf_token');
                setToken(null);
                setRefreshToken(null);
                setCurrentUser(null);
                // navigate('/login');
                return { success: true, data: response.data.data };

            }
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Logout failed'
            };
        }
        
    };

    const refreshTokenHandle = async () => {
        try {
            const response = await api.post('/auth/refresh-token', {
                refreshtoken: localStorage.getItem('rf_token')
            });

            const { refreshToken } = response.data.data;
            localStorage.setItem('rf_token', refreshToken);
            setRefreshToken(refreshToken);

            return true;
        } catch (error) {
            logout();
            return false;
        }
    };

    const value = {
        currentUser,
        token,
        refreshToken,
        loading,
        login,
        register,
        logout,
        refreshTokenHandle,
        isAuthenticated: !!currentUser
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};