
import React, { useState, useEffect, useCallback } from 'react';
import { Task } from '../types';
import { api } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import Layout from '../components/layout/Layout';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Spinner from '../components/ui/Spinner';
import { PLATFORM_ICONS } from '../constants';

const TaskCard: React.FC<{ task: Task, onComplete: (taskId: string) => Promise<void>, isCompleting: string | null }> = ({ task, onComplete, isCompleting }) => {
    const handleComplete = () => {
        // Redirect to the URL in a new tab
        window.open(task.url, '_blank', 'noopener,noreferrer');
        // Then run the completion logic
        onComplete(task.id);
    };

    return (
        <Card className="flex flex-col justify-between">
            <div>
                <div className="flex justify-between items-start">
                    <div className="flex items-center space-x-3">
                        <span className="text-primary-400">{PLATFORM_ICONS[task.platform]}</span>
                        <h3 className="text-lg font-bold text-white">{task.platform} Task</h3>
                    </div>
                    <div className="text-right">
                        <p className="text-2xl font-bold text-yellow-300">+{task.coinReward}</p>
                        <p className="text-xs text-yellow-500">COINS</p>
                    </div>
                </div>
                <p className="text-sm text-slate-400 mt-1">By {task.creatorUsername}</p>
                <p className="text-slate-300 mt-4 h-16">
                    Complete this task by visiting the link and performing the required action (e.g., Like, Follow).
                </p>
            </div>
            <div className="mt-4">
                <Button 
                    className="w-full" 
                    onClick={handleComplete} 
                    isLoading={isCompleting === task.id}
                    disabled={!!isCompleting}
                >
                    {isCompleting === task.id ? 'Completing...' : 'Complete Task & Earn'}
                </Button>
            </div>
        </Card>
    );
};

const FindTasksPage: React.FC = () => {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isCompleting, setIsCompleting] = useState<string | null>(null);
    const { user, refreshUser } = useAuth();

    const fetchTasks = useCallback(async () => {
        if (!user) return;
        setIsLoading(true);
        try {
            const availableTasks = await api.getAvailableTasks();
            setTasks(availableTasks);
        } catch (error) {
            console.error("Failed to fetch tasks", error);
        } finally {
            setIsLoading(false);
        }
    }, [user]);

    useEffect(() => {
        fetchTasks();
    }, [fetchTasks]);

    const handleCompleteTask = async (taskId: string) => {
        if (!user) return;
        setIsCompleting(taskId);
        try {
            await api.completeTask(taskId);
            await refreshUser(); // Update coin balance in header
            await fetchTasks(); // Refresh the list of tasks
        } catch (error) {
            console.error("Failed to complete task:", error);
            alert(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
        } finally {
            setIsCompleting(null);
        }
    };

    return (
        <Layout>
            <div className="mb-8">
                <h1 className="text-4xl font-bold text-white">Find Tasks</h1>
                <p className="text-lg text-slate-300 mt-2">Complete tasks to earn coins and boost your balance.</p>
            </div>
            {isLoading ? (
                <div className="flex justify-center items-center h-64">
                    <Spinner size="lg" />
                </div>
            ) : tasks.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {tasks.map(task => (
                        <TaskCard key={task.id} task={task} onComplete={handleCompleteTask} isCompleting={isCompleting}/>
                    ))}
                </div>
            ) : (
                <Card className="text-center py-16">
                    <h2 className="text-2xl font-bold text-white">No Tasks Available</h2>
                    <p className="text-slate-400 mt-2">Check back later for more tasks, or create one yourself!</p>
                </Card>
            )}
        </Layout>
    );
};

export default FindTasksPage;
