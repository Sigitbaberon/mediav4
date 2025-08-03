
import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Logo from '../ui/Logo';
import Button from '../ui/Button';
import { Role } from '../../types';

const CoinIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.414-1.414L11 10.586V6z" clipRule="evenodd" />
    </svg>
);

const Header: React.FC = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const navLinkClass = ({ isActive }: {isActive: boolean}) => 
        `px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive ? 'bg-slate-700 text-white' : 'text-slate-300 hover:bg-slate-700 hover:text-white'}`;

    return (
        <header className="bg-slate-800/80 backdrop-blur-sm border-b border-slate-700 sticky top-0 z-50">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <div className="flex items-center space-x-8">
                        <Logo />
                        <nav className="hidden md:flex items-center space-x-4">
                            <NavLink to="/dashboard" className={navLinkClass}>Dashboard</NavLink>
                             {user?.role === Role.USER && (
                                <>
                                    <NavLink to="/find-tasks" className={navLinkClass}>Find Tasks</NavLink>
                                    <NavLink to="/my-tasks" className={navLinkClass}>My Tasks</NavLink>
                                </>
                            )}
                        </nav>
                    </div>
                    <div className="flex items-center space-x-4">
                        {user && (
                             <div className="flex items-center space-x-2 bg-slate-700 px-3 py-1.5 rounded-full">
                                <CoinIcon />
                                <span className="font-semibold text-yellow-300">{user.coins}</span>
                             </div>
                        )}
                        <span className="text-slate-300 hidden sm:block">Welcome, {user?.username}</span>
                        <Button onClick={handleLogout} size="sm" variant="secondary">Logout</Button>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
