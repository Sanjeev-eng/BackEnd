export interface Message {
  id: string;
  sender: 'Anonymous 1' | 'Anonymous 2';
  text: string;
  timestamp: number;
}

export interface User {
  id: string;
  role: 'Anonymous 1' | 'Anonymous 2';
}

export interface Room {
  id: string;
  users: User[];
  messages: Message[];
  createdAt: number;
}
