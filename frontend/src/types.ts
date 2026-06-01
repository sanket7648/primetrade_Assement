export interface User {
  id: number;
  name: string;
  email: string;
  role: 'user' | 'admin';
}

export interface Task {
  id: number;
  title: string;
  description: string;
  status: 'pending' | 'completed';
  userId: number;
}