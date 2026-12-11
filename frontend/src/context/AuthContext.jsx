import { createContext, useState, useEffect, useContext } from 'react';
import api from '../api/axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Restore session from localStorage if token and user exist
        try {
            const storedUser = localStorage.getItem('user');
            const token = localStorage.getItem('token');
            if (storedUser && token) {
                const parsedUser = JSON.parse(storedUser);
                setUser(parsedUser);
            }
        } catch (e) {
            console.error('Failed to parse stored user from localStorage', e);
            localStorage.removeItem('user');
            localStorage.removeItem('token');
        } finally {
            setLoading(false);
        }
    }, []);

    // Login for returning verified users
    const login = async (email, password) => {
        const { data } = await api.post('/auth/login', { email, password });
        localStorage.setItem('user', JSON.stringify(data));
        localStorage.setItem('token', data.token);
        setUser(data);
        return data;
    };

    // User registration (creates unverified account & sends OTP)
    // Note: Does not set user/token as user must verify email first
    const signup = async (name, email, password, confirmPassword) => {
        const { data } = await api.post('/auth/register', {
            name,
            email,
            password,
            confirmPassword,
        });
        return data;
    };

    // Verify 6-digit email OTP (authenticates and issues JWT token)
    const verifyEmail = async (email, otp) => {
        const { data } = await api.post('/auth/verify-email', { email, otp });
        if (data.token) {
            localStorage.setItem('user', JSON.stringify(data));
            localStorage.setItem('token', data.token);
            setUser(data);
        }
        return data;
    };

    // Resend 6-digit email verification OTP
    const resendOTP = async (email) => {
        const { data } = await api.post('/auth/resend-otp', { email });
        return data;
    };

    // Request password reset OTP
    const forgotPassword = async (email) => {
        const { data } = await api.post('/auth/forgot-password', { email });
        return data;
    };

    // Reset password with 6-digit OTP and new password
    const resetPassword = async (email, otp, newPassword, confirmPassword) => {
        const { data } = await api.post('/auth/reset-password', {
            email,
            otp,
            newPassword,
            confirmPassword,
        });
        return data;
    };

    // Logout user
    const logout = () => {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        setUser(null);
    };

    // Update profile
    const updateProfile = async (formData) => {
        const { data } = await api.put('/auth/profile', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        localStorage.setItem('user', JSON.stringify(data));
        setUser(data);
        return data;
    };

    // Refresh profile data
    const fetchProfile = async () => {
        const { data } = await api.get('/auth/profile');
        const updatedUser = { ...user, ...data };
        localStorage.setItem('user', JSON.stringify(updatedUser));
        setUser(updatedUser);
        return updatedUser;
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                login,
                signup,
                verifyEmail,
                resendOTP,
                forgotPassword,
                resetPassword,
                logout,
                updateProfile,
                fetchProfile,
                isAuthenticated: !!user && user.emailVerified !== false,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
