const express = require('express');
const prisma = require('../prismaClient');

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { creatorId, question, options } = req.body;

    if (!creatorId || !question || !options || !Array.isArray(options) || options.length < 2) {
      return res.status(400).json({ 
        error: 'creatorId, question, and at least 2 options are required' 
      });
    }

    const creator = await prisma.user.findUnique({
      where: { id: creatorId }
    });

    if (!creator) {
      return res.status(400).json({ error: 'Creator not found' });
    }

    const poll = await prisma.poll.create({
      data: {
        question,
        isPublished: true,
        creatorId,
        options: {
          create: options.map(optionText => ({ text: optionText }))
        }
      },
      include: {
        options: true,
        creator: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    res.status(201).json(poll);
  } catch (error) {
    console.error('Error creating poll:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/:pollId', async (req, res) => {
  try {
    const { pollId } = req.params;

    const poll = await prisma.poll.findUnique({
      where: { id: pollId },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        options: {
          include: {
            _count: {
              select: { votes: true }
            }
          }
        }
      }
    });

    if (!poll) {
      return res.status(404).json({ error: 'Poll not found' });
    }

    const formattedPoll = {
      ...poll,
      options: poll.options.map(option => ({
        id: option.id,
        text: option.text,
        voteCount: option._count.votes
      }))
    };

    res.json(formattedPoll);
  } catch (error) {
    console.error('Error fetching poll:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/:pollId/options', async (req, res) => {
  try {
    const { pollId } = req.params;
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'Option text is required' });
    }

    const poll = await prisma.poll.findUnique({
      where: { id: pollId }
    });

    if (!poll) {
      return res.status(404).json({ error: 'Poll not found' });
    }

    const option = await prisma.pollOption.create({
      data: {
        text,
        pollId
      }
    });

    res.status(201).json(option);
  } catch (error) {
    console.error('Error adding poll option:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/:pollId/results', async (req, res) => {
  try {
    const { pollId } = req.params;

    const poll = await prisma.poll.findUnique({
      where: { id: pollId }
    });

    if (!poll) {
      return res.status(404).json({ error: 'Poll not found' });
    }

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
      voteCount: option._count.votes
    }));

    res.json({
      pollId,
      question: poll.question,
      results: formattedResults
    });
  } catch (error) {
    console.error('Error fetching poll results:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;