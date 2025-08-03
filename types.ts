
export enum Platform {
  Facebook = 'Facebook',
  YouTube = 'YouTube',
  Instagram = 'Instagram',
  TikTok = 'TikTok',
}

export enum Role {
  USER = 'USER',
  ADMIN = 'ADMIN',
}

export interface User {
  id: string;
  username: string;
  password_hash: string;
  role: Role;
  coins: number;
}

export interface Task {
  id:string;
  creatorId: string;
  creatorUsername: string;
  platform: Platform;
  url: string;
  engagementsTarget: number;
  engagementsCompleted: number;
  coinReward: number; // Coins earned by completer
  totalCost: number; // Coins paid by creator
  createdAt: string; // ISO string
  completedBy: string[]; // Array of user IDs who completed this task
}

export interface AdminStats {
  totalUsers: number;
  totalTasks: number;
  totalCoins: number;
  tasksByPlatform: { platform: Platform; count: number }[];
}
