import { Server, Socket } from 'socket.io';
import { roomStore } from './store.js';
import { Message } from './types.js';

export const setupSocketHandlers = (io: Server) => {
  io.on('connection', (socket: Socket) => {
    console.log('User connected:', socket.id);

    socket.on('create-room', (callback) => {
      const roomId = Math.random().toString(36).substring(2, 8).toUpperCase();
      roomStore.createRoom(roomId);
      console.log(`Room created: ${roomId}`);
      callback({ roomId });
    });

    socket.on('join-room', ({ roomId }, callback) => {
      const user = roomStore.joinRoom(roomId, socket.id);
      if (user) {
        socket.join(roomId);
        console.log(`User ${socket.id} joined room ${roomId} as ${user.role}`);
        
        // Notify others in the room
        socket.to(roomId).emit('user-joined', { role: user.role });
        
        callback({ success: true, role: user.role });
      } else {
        callback({ success: false, message: 'Room full or does not exist' });
      }
    });

    socket.on('send-message', ({ roomId, text }) => {
      const room = roomStore.getRoom(roomId);
      if (room) {
        const user = room.users.find(u => u.id === socket.id);
        if (user) {
          const message: Message = {
            id: Math.random().toString(36).substring(2, 9),
            sender: user.role,
            text,
            timestamp: Date.now(),
          };
          room.messages.push(message);
          io.to(roomId).emit('new-message', message);
        }
      }
    });

    socket.on('typing', ({ roomId, isTyping }) => {
      const room = roomStore.getRoom(roomId);
      if (room) {
        const user = room.users.find(u => u.id === socket.id);
        if (user) {
          socket.to(roomId).emit('user-typing', { role: user.role, isTyping });
        }
      }
    });

    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id);
      const roomId = roomStore.leaveRoom(socket.id);
      if (roomId) {
        io.to(roomId).emit('user-left');
      }
    });
  });
};
