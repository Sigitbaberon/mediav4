
import { User, Task, Role, Platform, AdminStats } from '../types';

// This file now makes REAL API calls to the Cloudflare Worker backend.

const API_BASE_URL = '/api'; // Using a relative path for Cloudflare Pages service bindings

// Helper to get the token and create headers for authorized requests
const getAuthHeaders = () => {
    const token = localStorage.getItem('raxnet_token');
    if (!token) {
        throw new Error("No auth token found. Please log in.");
    }
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    };
};

// Helper to handle API responses
const handleResponse = async <T>(response: Response): Promise<T> => {
    if (!response.ok) {
        let message = `HTTP error! status: ${response.status}`;
        try {
            const errBody = await response.json();
            if (errBody && typeof errBody.error === 'string') {
                message = errBody.error;
            }
        } catch (e) {
            // The body wasn't JSON or something else went wrong, stick with the status code message.
        }
        throw new Error(message);
    }
    return response.json();
};


// --- API FUNCTIONS ---

export const api = {
    async register(username: string, password: string): Promise<{user: User, token: string}> {
        const response = await fetch(`${API_BASE_URL}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password }),
        });
        return handleResponse<{user: User, token: string}>(response);
    },

    async login(username: string, password: string): Promise<{user: User, token: string}> {
        const response = await fetch(`${API_BASE_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password }),
        });
        return handleResponse<{user: User, token: string}>(response);
    },

    async getCurrentUser(): Promise<User> {
        const response = await fetch(`${API_BASE_URL}/me`, {
            headers: getAuthHeaders()
        });
        return handleResponse<User>(response);
    },

    async getAvailableTasks(): Promise<Task[]> {
        const response = await fetch(`${API_BASE_URL}/tasks/available`, {
            headers: getAuthHeaders()
        });
        return handleResponse<Task[]>(response);
    },

    async getUserTasks(): Promise<Task[]> {
         const response = await fetch(`${API_BASE_URL}/tasks/my`, {
            headers: getAuthHeaders()
        });
        return handleResponse<Task[]>(response);
    },
    
    async createTask(platform: Platform, url: string, engagementsTarget: number, coinReward: number): Promise<Task> {
       const response = await fetch(`${API_BASE_URL}/tasks`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({ platform, url, engagementsTarget, coinReward }),
        });
        return handleResponse<Task>(response);
    },

    async completeTask(taskId: string): Promise<{task: Task, user: User}> {
        const response = await fetch(`${API_BASE_URL}/tasks/${taskId}/complete`, {
            method: 'POST',
            headers: getAuthHeaders()
        });
        return handleResponse<{task: Task, user: User}>(response);
    },

    // --- ADMIN FUNCTIONS ---
    async getAdminStats(): Promise<AdminStats> {
        const response = await fetch(`${API_BASE_URL}/admin/stats`, {
            headers: getAuthHeaders()
        });
        return handleResponse<AdminStats>(response);
    },

    async getAllUsers(): Promise<User[]> {
        const response = await fetch(`${API_BASE_URL}/admin/users`, {
            headers: getAuthHeaders()
        });
        return handleResponse<User[]>(response);
    },

    async getAllTasks(): Promise<Task[]> {
        const response = await fetch(`${API_BASE_URL}/admin/tasks`, {
            headers: getAuthHeaders()
        });
        return handleResponse<Task[]>(response);
    }
};
