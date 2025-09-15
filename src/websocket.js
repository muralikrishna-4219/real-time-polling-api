const { Server } = require('socket.io');
const prisma = require('./prismaClient');

let io;

function initializeWebSocket(server) {
  io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);

    socket.on('joinPoll', (data) => {
      const { pollId } = data;
      if (pollId) {
        socket.join(`poll-${pollId}`);
        console.log(`Socket ${socket.id} joined poll room: poll-${pollId}`);
      }
    });

    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
    });
  });

  return io;
}

async function broadcastVoteUpdate(pollId) {
  if (!io) return;

  try {
    const results = await prisma.pollOption.findMany({
      where: { pollId },
      include: {
        _count: {
          select: { votes: true }
        }
      }
    });

    const formattedResults = results.map(option => ({
      optionId: option.id,
      text: option.text,
      votes: option._count.votes
    }));

    io.to(`poll-${pollId}`).emit('voteUpdate', {
      pollId,
      results: formattedResults
    });

    console.log(`Broadcasted vote update for poll ${pollId}`);
  } catch (error) {
    console.error('Error broadcasting vote update:', error);
  }
}

module.exports = {
  initializeWebSocket,
  broadcastVoteUpdate
};