import { Room, User } from './types.js';

class RoomStore {
  private rooms: Map<string, Room> = new Map();

  createRoom(roomId: string): Room {
    const room: Room = {
      id: roomId,
      users: [],
      messages: [],
      createdAt: Date.now(),
    };
    this.rooms.set(roomId, room);
    return room;
  }

  getRoom(roomId: string): Room | undefined {
    return this.rooms.get(roomId);
  }

  joinRoom(roomId: string, userId: string): User | null {
    const room = this.rooms.get(roomId);
    if (!room) return null;
    if (room.users.length >= 2) return null;

    const role = room.users.length === 0 ? 'Anonymous 1' : 'Anonymous 2';
    const user: User = { id: userId, role };
    room.users.push(user);
    return user;
  }

  leaveRoom(userId: string): string | null {
    for (const [roomId, room] of this.rooms.entries()) {
      const userIndex = room.users.findIndex((u) => u.id === userId);
      if (userIndex !== -1) {
        room.users.splice(userIndex, 1);
        if (room.users.length === 0) {
          this.rooms.delete(roomId);
          return null; // Room deleted
        }
        return roomId;
      }
    }
    return null;
  }

  removeRoom(roomId: string) {
    this.rooms.delete(roomId);
  }
}

export const roomStore = new RoomStore();
