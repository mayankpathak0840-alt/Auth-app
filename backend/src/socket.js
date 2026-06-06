const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');

// Authenticate socket using JWT passed via query: ?token=...
function initSocket(server) {
  const io = new Server(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST']
    }
  });

  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.query?.token;
      if (!token) return next(new Error('No token provided'));

      const payload = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = {
        id: payload.sub,
        name: payload.name
      };

      next();
    } catch (err) {
      next(new Error('Invalid token'));
    }
  });

  // Map: userId -> socketId (simple single-device assumption for academic project)
  const userToSocket = new Map();

  io.on('connection', (socket) => {
    const userId = socket.user.id;
    userToSocket.set(userId, socket.id);

    socket.emit('socket:connected', { userId, name: socket.user.name });

    // Find a user and request call setup.
    socket.on('call:connect', ({ toUserId, roomId }) => {
      const targetSocketId = userToSocket.get(toUserId);
      if (!targetSocketId) {
        socket.emit('call:error', { message: 'Target user is not online' });
        return;
      }

      socket.join(roomId);
      io.sockets.sockets.get(targetSocketId)?.join(roomId);

      io.to(roomId).emit('call:peer-ready', {
        roomId,
        fromUserId: userId,
        fromName: socket.user.name
      });
    });

    // WebRTC signaling relay
    socket.on('webrtc:offer', ({ roomId, offer, toUserId }) => {
      const targetSocketId = userToSocket.get(toUserId);
      if (!targetSocketId) return;
      io.to(targetSocketId).emit('webrtc:offer', { roomId, offer, fromUserId: userId });
    });

    socket.on('webrtc:answer', ({ roomId, answer, toUserId }) => {
      const targetSocketId = userToSocket.get(toUserId);
      if (!targetSocketId) return;
      io.to(targetSocketId).emit('webrtc:answer', { roomId, answer, fromUserId: userId });
    });

    socket.on('webrtc:ice-candidate', ({ roomId, candidate, toUserId }) => {
      const targetSocketId = userToSocket.get(toUserId);
      if (!targetSocketId) return;
      io.to(targetSocketId).emit('webrtc:ice-candidate', {
        roomId,
        candidate,
        fromUserId: userId
      });
    });

    socket.on('disconnect', () => {
      userToSocket.delete(userId);
    });
  });
}

module.exports = { initSocket };

