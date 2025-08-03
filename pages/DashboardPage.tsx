import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useAuth } from '../hooks/useAuth';
import Layout from '../components/layout/Layout';
import { Role, AdminStats, User, Task, Platform } from '../types';
import { api } from '../services/api';
import Card from '../components/ui/Card';
import Spinner from '../components/ui/Spinner';
import Button from '../components/ui/Button';
import { useNavigate } from 'react-router-dom';
import { PLATFORM_ICONS } from '../constants';

const StatCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode }> = ({ title, value, icon }) => (
    <Card className="flex items-center p-4">
        <div className="p-3 mr-4 text-primary-400 bg-primary-900/50 rounded-full">
            {icon}
        </div>
        <div>
            <p className="text-sm font-medium text-slate-400">{title}</p>
            <p className="text-2xl font-bold text-white">{value}</p>
        </div>
    </Card>
);

const AdminDashboard: React.FC = () => {
    const [stats, setStats] = useState<AdminStats | null>(null);
    const [users, setUsers] = useState<User[]>([]);
    const [tasks, setTasks] = useState<Task[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            try {
                const [statsData, usersData, tasksData] = await Promise.all([
                    api.getAdminStats(),
                    api.getAllUsers(),
                    api.getAllTasks()
                ]);
                setStats(statsData);
                setUsers(usersData);
                setTasks(tasksData.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
            } catch (error) {
                console.error("Failed to fetch admin data", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, []);

    if (isLoading) return <div className="flex justify-center items-center py-16"><Spinner size="lg" /></div>;

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard title="Total Users" value={stats?.totalUsers ?? 0} icon={<UserGroupIcon />} />
                <StatCard title="Total Tasks" value={stats?.totalTasks ?? 0} icon={<ListBulletIcon />} />
                <StatCard title="Total Coins in Circulation" value={stats?.totalCoins ?? 0} icon={<CoinIcon />} />
            </div>
            
            <Card>
                <h2 className="text-xl font-bold text-white mb-4">Tasks by Platform</h2>
                 <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={stats?.tasksByPlatform}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                        <XAxis dataKey="platform" stroke="#9ca3af" />
                        <YAxis stroke="#9ca3af" />
                        <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151' }} />
                        <Legend />
                        <Bar dataKey="count" fill="#3b82f6" />
                    </BarChart>
                </ResponsiveContainer>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <TableCard title="All Users" headers={['Username', 'Role', 'Coins']}>
                    {users.map(user => (
                        <tr key={user.id} className="border-b border-slate-700 hover:bg-slate-700/50">
                            <td className="px-4 py-3 text-white">{user.username}</td>
                            <td className="px-4 py-3"><span className={`px-2 py-1 text-xs font-semibold rounded-full ${user.role === Role.ADMIN ? 'bg-purple-600 text-white' : 'bg-sky-600 text-white'}`}>{user.role}</span></td>
                            <td className="px-4 py-3 text-yellow-300">{user.coins}</td>
                        </tr>
                    ))}
                </TableCard>
                <TableCard title="All Tasks" headers={['Platform', 'Creator', 'Progress']}>
                    {tasks.map(task => (
                        <tr key={task.id} className="border-b border-slate-700 hover:bg-slate-700/50">
                            <td className="px-4 py-3 text-white flex items-center space-x-2">{PLATFORM_ICONS[task.platform as Platform]} <span>{task.platform}</span></td>
                            <td className="px-4 py-3 text-white">{task.creatorUsername}</td>
                            <td className="px-4 py-3 text-white">{task.engagementsCompleted} / {task.engagementsTarget}</td>
                        </tr>
                    ))}
                </TableCard>
            </div>
        </div>
    );
};

const UserDashboard: React.FC<{user: User}> = ({ user }) => {
    const navigate = useNavigate();
    const [userTasks, setUserTasks] = useState<Task[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    
    useEffect(() => {
        setIsLoading(true);
        api.getUserTasks().then(tasks => {
            setUserTasks(tasks.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
            setIsLoading(false);
        });
    }, [user.id]);

    const activeTasks = userTasks.filter(t => t.engagementsCompleted < t.engagementsTarget).length;
    // Note: "Tasks Completed" by the user is not explicitly tracked on the user object in this model.
    // This would require a more complex data model, so we'll omit it from the dashboard for now.

    if (isLoading) return <div className="flex justify-center items-center py-16"><Spinner size="lg" /></div>;

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-white">Welcome, {user.username}!</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <StatCard title="My Active Tasks" value={activeTasks} icon={<ListBulletIcon />} />
                <StatCard title="Total Tasks Created" value={userTasks.length} icon={<PlusCircleIcon />} />
            </div>

            <Card className="text-center">
                <h2 className="text-2xl font-bold text-white">What would you like to do?</h2>
                <p className="text-slate-300 mt-2 mb-6">Create a new task to get engagement, or complete tasks to earn coins.</p>
                <div className="flex justify-center space-x-4">
                    <Button size="lg" onClick={() => navigate('/create-task')}>
                        <PlusCircleIcon className="w-5 h-5 mr-2" />
                        Create New Task
                    </Button>
                    <Button size="lg" variant="secondary" onClick={() => navigate('/find-tasks')}>
                         <MagnifyingGlassIcon className="w-5 h-5 mr-2" />
                        Find Tasks
                    </Button>
                </div>
            </Card>

            <div>
                 <h2 className="text-2xl font-bold text-white mb-4">My Recent Tasks</h2>
                 <TableCard headers={['Platform', 'Progress', 'URL', 'Cost']}>
                    {userTasks.slice(0,5).map(task => (
                        <tr key={task.id} className="border-b border-slate-700 hover:bg-slate-700/50">
                            <td className="px-4 py-3 text-white flex items-center space-x-2">{PLATFORM_ICONS[task.platform]} <span>{task.platform}</span></td>
                            <td className="px-4 py-3 text-white">{task.engagementsCompleted} / {task.engagementsTarget}</td>
                            <td className="px-4 py-3 text-primary-400 hover:underline truncate max-w-xs"><a href={task.url} target="_blank" rel="noopener noreferrer">{task.url}</a></td>
                            <td className="px-4 py-3 text-red-400">{task.totalCost} Coins</td>
                        </tr>
                    ))}
                    {userTasks.length === 0 && (
                        <tr><td colSpan={4} className="text-center py-4 text-slate-400">You haven't created any tasks yet.</td></tr>
                    )}
                 </TableCard>
                 {userTasks.length > 5 && <Button variant="ghost" className="mt-4 w-full" onClick={() => navigate('/my-tasks')}>View All My Tasks</Button>}
            </div>
        </div>
    );
};


const TableCard: React.FC<{title?: string; headers: string[]; children: React.ReactNode}> = ({title, headers, children}) => (
    <Card className="p-0 overflow-hidden">
        {title && <h2 className="text-xl font-bold text-white p-4 border-b border-slate-700">{title}</h2>}
        <div className="overflow-x-auto">
            <table className="w-full text-left">
                <thead className="bg-slate-700/50">
                    <tr>
                        {headers.map(h => <th key={h} className="px-4 py-2 text-sm font-semibold text-slate-300 uppercase tracking-wider">{h}</th>)}
                    </tr>
                </thead>
                <tbody>
                    {children}
                </tbody>
            </table>
        </div>
    </Card>
)

const DashboardPage: React.FC = () => {
    const { user } = useAuth();
    if (!user) return null; // Should be handled by ProtectedRoute, but good practice

    return (
        <Layout>
            {user.role === Role.ADMIN ? <AdminDashboard /> : <UserDashboard user={user} />}
        </Layout>
    );
};

// Icons (as React Functional Components)
const UserGroupIcon: React.FC<{className?: string}> = ({ className = "h-6 w-6" }) => <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.653-.122-1.28-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.653.122-1.28.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>;
const ListBulletIcon: React.FC<{className?: string}> = ({ className = "h-6 w-6" }) => <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" /></svg>;
const CoinIcon: React.FC<{className?: string}> = ({ className = "h-6 w-6" }) => <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v.01" /></svg>;
const CheckCircleIcon: React.FC<{className?: string}> = ({ className = "h-6 w-6" }) => <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const PlusCircleIcon: React.FC<{className?: string}> = ({ className = "h-6 w-6" }) => <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const MagnifyingGlassIcon: React.FC<{className?: string}> = ({ className = "h-6 w-6" }) => <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>;

export default DashboardPage;
