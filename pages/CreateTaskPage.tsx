
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import { useAuth } from '../hooks/useAuth';
import { Platform } from '../types';
import { api } from '../services/api';
import { PLATFORM_ICONS } from '../constants';

const CreateTaskPage: React.FC = () => {
    const { user, refreshUser } = useAuth();
    const navigate = useNavigate();
    const [platform, setPlatform] = useState<Platform>(Platform.Facebook);
    const [url, setUrl] = useState('');
    const [engagementsTarget, setEngagementsTarget] = useState(10);
    const [coinReward, setCoinReward] = useState(5);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const totalCost = engagementsTarget * coinReward;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) {
            setError('You must be logged in to create a task.');
            return;
        }
        if (totalCost > user.coins) {
            setError('You do not have enough coins for this task.');
            return;
        }
        if (!url.startsWith('http://') && !url.startsWith('https://')) {
            setError('Please enter a valid URL (starting with http:// or https://)');
            return;
        }
        
        setError('');
        setIsLoading(true);

        try {
            await api.createTask(platform, url, engagementsTarget, coinReward);
            await refreshUser();
            navigate('/my-tasks');
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to create task');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Layout>
            <div className="max-w-2xl mx-auto">
                <div className="mb-8 text-center">
                    <h1 className="text-4xl font-bold text-white">Create a New Task</h1>
                    <p className="text-lg text-slate-300 mt-2">Get more engagement on your social media content.</p>
                </div>
                <Card>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">Platform</label>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                {Object.values(Platform).map(p => (
                                    <button
                                        type="button"
                                        key={p}
                                        onClick={() => setPlatform(p)}
                                        className={`flex items-center justify-center space-x-2 p-3 rounded-md border-2 transition-colors ${platform === p ? 'bg-primary-600 border-primary-500' : 'bg-slate-700 border-slate-600 hover:border-slate-500'}`}
                                    >
                                        {PLATFORM_ICONS[p]}
                                        <span className="text-white font-semibold">{p}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <Input
                            id="url"
                            label="URL"
                            type="url"
                            placeholder="https://www.facebook.com/your-post"
                            value={url}
                            onChange={e => setUrl(e.target.value)}
                            required
                        />

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                             <Input
                                id="engagements"
                                label="Number of Engagements"
                                type="number"
                                min="1"
                                max="1000"
                                value={engagementsTarget}
                                onChange={e => setEngagementsTarget(Math.max(1, parseInt(e.target.value, 10) || 1))}
                                required
                            />
                            <Input
                                id="reward"
                                label="Coins per Engagement"
                                type="number"
                                min="1"
                                max="100"
                                value={coinReward}
                                onChange={e => setCoinReward(Math.max(1, parseInt(e.target.value, 10) || 1))}
                                required
                            />
                        </div>

                        <Card className="bg-slate-900/50">
                            <div className="flex justify-between items-center">
                                <span className="text-lg font-semibold text-slate-300">Total Cost:</span>
                                <span className={`text-2xl font-bold ${totalCost > (user?.coins ?? 0) ? 'text-red-400' : 'text-yellow-300'}`}>
                                    {totalCost} Coins
                                </span>
                            </div>
                             <p className={`text-sm text-right mt-1 ${totalCost > (user?.coins ?? 0) ? 'text-red-400' : 'text-slate-400'}`}>
                                Your balance: {user?.coins ?? 0} Coins
                            </p>
                        </Card>
                        
                        {error && <p className="text-sm text-center text-red-400">{error}</p>}

                        <Button type="submit" size="lg" className="w-full" isLoading={isLoading} disabled={totalCost > (user?.coins ?? 0)}>
                            Create Task
                        </Button>
                    </form>
                </Card>
            </div>
        </Layout>
    );
};

export default CreateTaskPage;
