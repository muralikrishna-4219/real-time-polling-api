const express = require('express');
const prisma = require('../prismaClient');
const { broadcastVoteUpdate } = require('../websocket');

const router = express.Router();

router.post('/:pollId/vote', async (req, res) => {
  try {
    const { pollId } = req.params;
    const { userId, optionId } = req.body;

    if (!userId || !optionId) {
      return res.status(400).json({ error: 'userId and optionId are required' });
    }

    const result = await prisma.$transaction(async (tx) => {
      const poll = await tx.poll.findUnique({
        where: { id: pollId }
      });

      if (!poll) {
        throw new Error('Poll not found');
      }

      const user = await tx.user.findUnique({
        where: { id: userId }
      });

      if (!user) {
        throw new Error('User not found');
      }

      const option = await tx.pollOption.findFirst({
        where: {
          id: optionId,
          pollId: pollId
        }
      });

      if (!option) {
        throw new Error('Option not found or does not belong to this poll');
      }

      const existingVote = await tx.vote.findFirst({
        where: {
          userId,
          pollId
        }
      });

      if (existingVote) {
        throw new Error('User has already voted on this poll');
      }

      const vote = await tx.vote.create({
        data: {
          userId,
          optionId,
          pollId
        },
        include: {
          user: {
            select: {
              id: true,
              name: true
            }
          },
          option: {
            select: {
              id: true,
              text: true
            }
          }
        }
      });

      return vote;
    });

    await broadcastVoteUpdate(pollId);

    res.status(201).json({
      message: 'Vote cast successfully',
      vote: result
    });

  } catch (error) {
    console.error('Error casting vote:', error);
    
    if (error.message === 'Poll not found') {
      return res.status(404).json({ error: 'Poll not found' });
    }
    
    if (error.message === 'User not found') {
      return res.status(404).json({ error: 'User not found' });
    }
    
    if (error.message === 'Option not found or does not belong to this poll') {
      return res.status(404).json({ error: 'Option not found or does not belong to this poll' });
    }
    
    if (error.message === 'User has already voted on this poll') {
      return res.status(400).json({ error: 'User has already voted on this poll' });
    }

    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;