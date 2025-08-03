
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Logo from '../components/ui/Logo';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';

const LoginPage: React.FC = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        try {
            await login(username, password);
            navigate('/dashboard');
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-900 p-4">
            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <Logo className="inline-block" />
                </div>
                <Card>
                    <h2 className="text-2xl font-bold text-center text-white mb-6">Welcome Back</h2>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <Input
                            id="username"
                            label="Username"
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                            autoComplete="username"
                        />
                        <Input
                            id="password"
                            label="Password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            autoComplete="current-password"
                        />
                        {error && <p className="text-sm text-red-400">{error}</p>}
                        <Button type="submit" className="w-full" isLoading={isLoading} size="lg">
                            Login
                        </Button>
                    </form>
                    <p className="text-center text-slate-400 mt-6 text-sm">
                        Don't have an account?{' '}
                        <Link to="/register" className="font-medium text-primary-400 hover:text-primary-300">
                            Sign up
                        </Link>
                    </p>
                </Card>
            </div>
        </div>
    );
};

export default LoginPage;
