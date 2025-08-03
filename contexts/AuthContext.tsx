import React, { createContext, useState, useEffect, useCallback } from 'react';
import { User } from '../types';
import { api } from '../services/api';
import Spinner from '../components/ui/Spinner';

interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (username: string, password: string) => Promise<User>;
    register: (username: string, password: string) => Promise<User>;
    logout: () => void;
    refreshUser: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);

    const checkUserSession = useCallback(async () => {
        setIsLoading(true);
        const token = localStorage.getItem('raxnet_token');
        if (token) {
            try {
                const currentUser = await api.getCurrentUser();
                setUser(currentUser);
            } catch (error) {
                console.error('Session check failed:', error);
                localStorage.removeItem('raxnet_token');
                setUser(null);
            }
        }
        setIsLoading(false);
    }, []);
    
    useEffect(() => {
        checkUserSession();
    }, [checkUserSession]);

    const login = async (username: string, password: string) => {
        const { user: loggedInUser, token } = await api.login(username, password);
        localStorage.setItem('raxnet_token', token);
        setUser(loggedInUser);
        return loggedInUser;
    };
    
    const register = async (username: string, password: string) => {
        const { user: newUser, token } = await api.register(username, password);
        localStorage.setItem('raxnet_token', token);
        setUser(newUser);
        return newUser;
    };

    const logout = () => {
        localStorage.removeItem('raxnet_token');
        setUser(null);
    };

    const refreshUser = async () => {
       const token = localStorage.getItem('raxnet_token');
       if (token) {
         try {
             const refreshedUser = await api.getCurrentUser();
             setUser(refreshedUser);
         } catch (error) {
             console.error("Failed to refresh user, logging out.", error);
             logout();
         }
       }
    };


    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-full bg-slate-900">
                <Spinner size="lg" />
            </div>
        );
    }

    return (
        <AuthContext.Provider value={{ user, isAuthenticated: !!user, isLoading, login, logout, register, refreshUser }}>
            {children}
        </AuthContext.Provider>
    );
};