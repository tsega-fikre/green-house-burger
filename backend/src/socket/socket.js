// Socket rooms:
// - admin         : admin users
// - kitchen       : kitchen staff
// - waiter:{id}   : individual waiter
// - driver:{id}   : individual driver
// - order:{id}    : customer tracking a specific order

export function setupSocket(io) {
  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    // Join a role-based room
    socket.on('join:role', ({ role, userId }) => {
      if (role === 'ADMIN') socket.join('admin');
      if (role === 'KITCHEN') socket.join('kitchen');
      if (role === 'WAITER') socket.join(`waiter:${userId}`);
      if (role === 'DRIVER') socket.join(`driver:${userId}`);
      console.log(`${role} ${userId || ''} joined room`);
    });

    // Customer tracks an order
    socket.on('track:order', ({ orderId }) => {
      socket.join(`order:${orderId}`);
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });
}

// Helper emitters used by controllers
export function emitToRoom(io, room, event, data) {
  io.to(room).emit(event, data);
}
