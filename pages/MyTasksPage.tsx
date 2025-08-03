
import React, { useState, useEffect, useCallback } from 'react';
import Layout from '../components/layout/Layout';
import { useAuth } from '../hooks/useAuth';
import { Task, Platform } from '../types';
import { api } from '../services/api';
import Card from '../components/ui/Card';
import Spinner from '../components/ui/Spinner';
import { PLATFORM_ICONS } from '../constants';

const MyTasksPage: React.FC = () => {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { user } = useAuth();

    const fetchUserTasks = useCallback(async () => {
        if (!user) return;
        setIsLoading(true);
        try {
            const userTasks = await api.getUserTasks();
            setTasks(userTasks.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
        } catch (error) {
            console.error("Failed to fetch user tasks", error);
        } finally {
            setIsLoading(false);
        }
    }, [user]);

    useEffect(() => {
        fetchUserTasks();
    }, [fetchUserTasks]);

    return (
        <Layout>
            <div className="mb-8">
                <h1 className="text-4xl font-bold text-white">My Tasks</h1>
                <p className="text-lg text-slate-300 mt-2">Track the progress of the tasks you've created.</p>
            </div>
            <Card className="p-0 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-700/50">
                            <tr>
                                <th className="px-6 py-3 text-sm font-semibold text-slate-300 uppercase tracking-wider">Platform</th>
                                <th className="px-6 py-3 text-sm font-semibold text-slate-300 uppercase tracking-wider">URL</th>
                                <th className="px-6 py-3 text-sm font-semibold text-slate-300 uppercase tracking-wider text-center">Progress</th>
                                <th className="px-6 py-3 text-sm font-semibold text-slate-300 uppercase tracking-wider text-center">Status</th>
                                <th className="px-6 py-3 text-sm font-semibold text-slate-300 uppercase tracking-wider text-right">Total Cost</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr><td colSpan={5} className="text-center py-16"><Spinner size="lg" /></td></tr>
                            ) : tasks.length > 0 ? (
                                tasks.map(task => {
                                    const isCompleted = task.engagementsCompleted >= task.engagementsTarget;
                                    const progressPercentage = (task.engagementsCompleted / task.engagementsTarget) * 100;
                                    return (
                                        <tr key={task.id} className="border-b border-slate-700 hover:bg-slate-700/50">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center space-x-3 text-white">
                                                    {PLATFORM_ICONS[task.platform as Platform]}
                                                    <span>{task.platform}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <a href={task.url} target="_blank" rel="noopener noreferrer" className="text-primary-400 hover:text-primary-300 hover:underline max-w-xs truncate block">
                                                    {task.url}
                                                </a>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center justify-center">
                                                    <div className="w-full bg-slate-600 rounded-full h-2.5">
                                                        <div className="bg-primary-500 h-2.5 rounded-full" style={{ width: `${progressPercentage}%` }}></div>
                                                    </div>
                                                    <span className="ml-3 text-white font-medium">{task.engagementsCompleted}/{task.engagementsTarget}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-center">
                                                <span className={`px-3 py-1 text-xs font-bold rounded-full ${isCompleted ? 'bg-green-500 text-white' : 'bg-yellow-500 text-slate-900'}`}>
                                                    {isCompleted ? 'Completed' : 'Active'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right font-semibold text-red-400">{task.totalCost} Coins</td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr><td colSpan={5} className="text-center py-16 text-slate-400">You haven't created any tasks yet.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>
        </Layout>
    );
};

export default MyTasksPage;
