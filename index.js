const express = require('express');
const { PrismaClient } = require('@prisma/client');
const cors = require('cors');
require('dotenv').config();

const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const app = express();
const prisma = new PrismaClient();

const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me';

const ALLOWED_TYPES = [
  'DREAM',
  'IDEA',
  'CHAPTER',
  'CHARACTER',
  'WORLDBUILDING',
  'SCRIPT'
];

const ALLOWED_CATEGORIES = [
  'BOOK',
  'MOVIE',
  'VIDEOGAME',
  'SERIES',
  'PERSONAL',
  'OTHER'
];

const ALLOWED_VISIBILITY = [
  'PRIVATE',
  'PUBLIC'
];

const allowedOrigins = [
  'http://localhost:3000',
  process.env.FRONTEND_URL
].filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error('Origin not allowed by CORS'));
    }
  })
);
app.use(express.json());

// -------------------------
// AUTH MIDDLEWARES
// -------------------------

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Authentication token is missing' });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }

    req.userId = decoded.userId;
    next();
  });
};

const optionalAuthenticateToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return next();
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (!err && decoded?.userId) {
      req.userId = decoded.userId;
    }

    next();
  });
};

// -------------------------
// HELPERS
// -------------------------

const normalizeEntryData = (body) => {
  const title = body.title?.trim();
  const content = body.content?.trim() || '';

  const type = (body.type || 'DREAM').toUpperCase();
  const category = (body.category || 'PERSONAL').toUpperCase();
  const visibility = (body.visibility || 'PRIVATE').toUpperCase();

  return {
    title,
    content,
    type,
    category,
    visibility
  };
};

const validateEntryData = ({ title, type, category, visibility }) => {
  if (!title) {
    return 'Title is required';
  }

  if (!ALLOWED_TYPES.includes(type)) {
    return `Invalid type. Allowed values: ${ALLOWED_TYPES.join(', ')}`;
  }

  if (!ALLOWED_CATEGORIES.includes(category)) {
    return `Invalid category. Allowed values: ${ALLOWED_CATEGORIES.join(', ')}`;
  }

  if (!ALLOWED_VISIBILITY.includes(visibility)) {
    return `Invalid visibility. Allowed values: ${ALLOWED_VISIBILITY.join(', ')}`;
  }

  return null;
};

const canViewEntry = (entry, userId) => {
  if (!entry) return false;
  if (entry.visibility === 'PUBLIC') return true;
  return entry.userId === userId;
};

const calculateRatingStats = (ratings = []) => {
  const ratingsCount = ratings.length;

  if (ratingsCount === 0) {
    return {
      averageRating: 0,
      ratingsCount: 0
    };
  }

  const total = ratings.reduce((sum, rating) => sum + rating.value, 0);
  const averageRating = Number((total / ratingsCount).toFixed(2));

  return {
    averageRating,
    ratingsCount
  };
};

const addRatingStatsToEntry = (entry, currentUserId = null) => {
  const ratings = entry.ratings || [];
  const { averageRating, ratingsCount } = calculateRatingStats(ratings);

  const userRating = currentUserId
    ? ratings.find((rating) => rating.userId === currentUserId)?.value || null
    : null;

  const { ratings: _ratings, _count, ...entryWithoutRatings } = entry;

  return {
    ...entryWithoutRatings,
    averageRating,
    ratingsCount,
    userRating,
    commentsCount: _count?.comments || 0,

    // Campo temporal para compatibilidad visual.
    score: averageRating
  };
};

const getPeriodDateFilter = (period) => {
  const now = new Date();

  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);

  if (period === 'today') {
    return {
      gte: startOfToday
    };
  }

  if (period === 'yesterday') {
    const startOfYesterday = new Date(startOfToday);
    startOfYesterday.setDate(startOfYesterday.getDate() - 1);

    return {
      gte: startOfYesterday,
      lt: startOfToday
    };
  }

  if (period === 'month') {
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    return {
      gte: startOfMonth
    };
  }

  if (period === 'year') {
    const startOfYear = new Date(now.getFullYear(), 0, 1);

    return {
      gte: startOfYear
    };
  }

  return null;
};

const buildPublicEntryWhere = ({ type, category, search }) => {
  const where = {
    visibility: 'PUBLIC'
  };

  const normalizedType = type?.toUpperCase();
  const normalizedCategory = category?.toUpperCase();
  const normalizedSearch = search?.trim();

  if (normalizedType && normalizedType !== 'ALL' && ALLOWED_TYPES.includes(normalizedType)) {
    where.type = normalizedType;
  }

  if (
    normalizedCategory &&
    normalizedCategory !== 'ALL' &&
    ALLOWED_CATEGORIES.includes(normalizedCategory)
  ) {
    where.category = normalizedCategory;
  }

  if (normalizedSearch) {
    where.OR = [
      {
        title: {
          contains: normalizedSearch
        }
      },
      {
        content: {
          contains: normalizedSearch
        }
      }
    ];
  }

  return where;
};
// -------------------------
// HEALTH CHECK
// -------------------------

app.get('/', (req, res) => {
  res.send('🌙 Sueñarium API is running');
});

// -------------------------
// AUTH ROUTES
// -------------------------

app.post('/register', async (req, res) => {
  const { email, password } = req.body;

  if (!email?.trim() || !password?.trim()) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must contain at least 6 characters' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await prisma.user.create({
      data: {
        email: email.trim().toLowerCase(),
        password: hashedPassword
      }
    });

    res.status(201).json({
      message: 'User created successfully',
      user: {
        id: newUser.id,
        email: newUser.email
      }
    });
  } catch (error) {
    res.status(400).json({ error: 'Email already exists or data is invalid' });
  }
});

app.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email?.trim() || !password?.trim()) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  try {
    const user = await prisma.user.findUnique({
      where: {
        email: email.trim().toLowerCase()
      }
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const passwordCorrect = await bcrypt.compare(password, user.password);

    if (!passwordCorrect) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { userId: user.id },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Welcome back',
      token,
      user: {
        id: user.id,
        email: user.email
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Login failed' });
  }
});

// -------------------------
// ENTRY ROUTES
// -------------------------

app.get('/entries', authenticateToken, async (req, res) => {
  try {
    const entries = await prisma.entry.findMany({
      where: {
        userId: req.userId
      },
      orderBy: {
        createdAt: 'desc'
      },
      include: {
        ratings: {
          select: {
            value: true,
            userId: true
          }
        },
        _count: {
          select: {
            comments: true
          }
        }
      }
    });

    const entriesWithStats = entries.map((entry) =>
      addRatingStatsToEntry(entry, req.userId)
    );

    res.json(entriesWithStats);
  } catch (error) {
    console.error('Error fetching entries:', error);
    res.status(500).json({ error: 'Error fetching entries' });
  }
});

app.get('/entries/public', optionalAuthenticateToken, async (req, res) => {
  const { type, category, search } = req.query;

  try {
    const entries = await prisma.entry.findMany({
      where: buildPublicEntryWhere({ type, category, search }),
      orderBy: {
        createdAt: 'desc'
      },
      include: {
        user: {
          select: {
            id: true,
            email: true
          }
        },
        ratings: {
          select: {
            value: true,
            userId: true
          }
        },
        _count: {
          select: {
            comments: true
          }
        }
      }
    });

    const entriesWithStats = entries.map((entry) =>
      addRatingStatsToEntry(entry, req.userId)
    );

    res.json(entriesWithStats);
  } catch (error) {
    console.error('Error fetching public entries:', error);
    res.status(500).json({ error: 'Error fetching public entries' });
  }
});

app.get('/entries/top', optionalAuthenticateToken, async (req, res) => {
  const period = req.query.period || 'all';
  const type = req.query.type?.toUpperCase();
  const category = req.query.category?.toUpperCase();
  const search = req.query.search?.trim();
  const limit = Math.min(Number(req.query.limit) || 10, 50);

  const createdAtFilter = getPeriodDateFilter(period);

  const where = buildPublicEntryWhere({
    type,
    category,
    search
  });

  if (createdAtFilter) {
    where.createdAt = createdAtFilter;
  }

  try {
    const entries = await prisma.entry.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            email: true
          }
        },
        ratings: {
          select: {
            value: true,
            userId: true
          }
        },
        _count: {
          select: {
            comments: true
          }
        }
      }
    });

    const rankedEntries = entries
      .map((entry) => addRatingStatsToEntry(entry, req.userId))
      .filter((entry) => entry.ratingsCount > 0)
      .sort((a, b) => {
        if (b.averageRating !== a.averageRating) {
          return b.averageRating - a.averageRating;
        }

        if (b.ratingsCount !== a.ratingsCount) {
          return b.ratingsCount - a.ratingsCount;
        }

        return new Date(b.createdAt) - new Date(a.createdAt);
      })
      .slice(0, limit);

    res.json(rankedEntries);
  } catch (error) {
    console.error('Error fetching top entries:', error);
    res.status(500).json({ error: 'Error fetching top entries' });
  }
});

app.get('/entries/:id', optionalAuthenticateToken, async (req, res) => {
  const entryId = Number(req.params.id);

  try {
    const entry = await prisma.entry.findUnique({
      where: {
        id: entryId
      },
      include: {
        user: {
          select: {
            id: true,
            email: true
          }
        },
        ratings: {
          select: {
            value: true,
            userId: true
          }
        },
        _count: {
          select: {
            comments: true
          }
        }
      }
    });

    if (!entry) {
      return res.status(404).json({ error: 'Entry not found' });
    }

    if (!canViewEntry(entry, req.userId)) {
      return res.status(403).json({ error: 'You do not have permission to view this entry' });
    }

    res.json(addRatingStatsToEntry(entry, req.userId));
  } catch (error) {
    console.error('Error fetching entry:', error);
    res.status(500).json({ error: 'Error fetching entry' });
  }
});

app.post('/entries', authenticateToken, async (req, res) => {
  const entryData = normalizeEntryData(req.body);
  const validationError = validateEntryData(entryData);

  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  try {
    const newEntry = await prisma.entry.create({
      data: {
        ...entryData,
        userId: req.userId
      },
      include: {
        ratings: {
          select: {
            value: true,
            userId: true
          }
        }
      }
    });

    res.status(201).json(addRatingStatsToEntry(newEntry, req.userId));
  } catch (error) {
    console.error('Error creating entry:', error);
    res.status(500).json({
      error: 'Could not create entry',
      details: error.message
    });
  }
});

app.put('/entries/:id', authenticateToken, async (req, res) => {
  const entryId = Number(req.params.id);
  const entryData = normalizeEntryData(req.body);
  const validationError = validateEntryData(entryData);

  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  try {
    const entry = await prisma.entry.findUnique({
      where: {
        id: entryId
      }
    });

    if (!entry || entry.userId !== req.userId) {
      return res.status(403).json({ error: 'You do not have permission to update this entry' });
    }

    const updatedEntry = await prisma.entry.update({
      where: {
        id: entryId
      },
      data: entryData,
      include: {
        ratings: {
          select: {
            value: true,
            userId: true
          }
        }
      }
    });

    res.json(addRatingStatsToEntry(updatedEntry, req.userId));
  } catch (error) {
    console.error('Error updating entry:', error);
    res.status(500).json({
      error: 'Could not update entry',
      details: error.message
    });
  }
});

app.delete('/entries/:id', authenticateToken, async (req, res) => {
  const entryId = Number(req.params.id);

  try {
    const entry = await prisma.entry.findUnique({
      where: {
        id: entryId
      }
    });

    if (!entry || entry.userId !== req.userId) {
      return res.status(403).json({ error: 'You do not have permission to delete this entry' });
    }

    await prisma.entry.delete({
      where: {
        id: entryId
      }
    });

    res.json({ message: 'Entry deleted successfully' });
  } catch (error) {
    console.error('Error deleting entry:', error);
    res.status(500).json({ error: 'Could not delete entry' });
  }
});

// -------------------------
// COMMENT ROUTES
// -------------------------

app.get('/entries/:id/comments', optionalAuthenticateToken, async (req, res) => {
  const entryId = Number(req.params.id);

  try {
    const entry = await prisma.entry.findUnique({
      where: {
        id: entryId
      }
    });

    if (!entry) {
      return res.status(404).json({ error: 'Entry not found' });
    }

    if (!canViewEntry(entry, req.userId)) {
      return res.status(403).json({ error: 'You do not have permission to view comments for this entry' });
    }

    const comments = await prisma.comment.findMany({
      where: {
        entryId,
        parentId: null
      },
      orderBy: {
        createdAt: 'asc'
      },
      include: {
        user: {
          select: {
            id: true,
            email: true
          }
        },
        replies: {
          orderBy: {
            createdAt: 'asc'
          },
          include: {
            user: {
              select: {
                id: true,
                email: true
              }
            }
          }
        }
      }
    });

    res.json(comments);
  } catch (error) {
    console.error('Error fetching comments:', error);
    res.status(500).json({ error: 'Error fetching comments' });
  }
});

app.post('/entries/:id/comments', authenticateToken, async (req, res) => {
  const entryId = Number(req.params.id);
  const content = req.body.content?.trim();
  const parentId = req.body.parentId ? Number(req.body.parentId) : null;

  if (!content) {
    return res.status(400).json({ error: 'Comment content is required' });
  }

  try {
    const entry = await prisma.entry.findUnique({
      where: {
        id: entryId
      }
    });

    if (!entry) {
      return res.status(404).json({ error: 'Entry not found' });
    }

    if (!canViewEntry(entry, req.userId)) {
      return res.status(403).json({ error: 'You do not have permission to comment on this entry' });
    }

    if (parentId) {
      const parentComment = await prisma.comment.findUnique({
        where: {
          id: parentId
        }
      });

      if (!parentComment || parentComment.entryId !== entryId) {
        return res.status(400).json({ error: 'Parent comment is invalid' });
      }
    }

    const newComment = await prisma.comment.create({
      data: {
        content,
        entryId,
        userId: req.userId,
        parentId
      },
      include: {
        user: {
          select: {
            id: true,
            email: true
          }
        }
      }
    });

    res.status(201).json(newComment);
  } catch (error) {
    console.error('Error creating comment:', error);
    res.status(500).json({ error: 'Could not create comment' });
  }
});

app.post('/comments/:id/replies', authenticateToken, async (req, res) => {
  const parentId = Number(req.params.id);
  const content = req.body.content?.trim();

  if (!content) {
    return res.status(400).json({ error: 'Reply content is required' });
  }

  try {
    const parentComment = await prisma.comment.findUnique({
      where: {
        id: parentId
      },
      include: {
        entry: true
      }
    });

    if (!parentComment) {
      return res.status(404).json({ error: 'Parent comment not found' });
    }

    if (!canViewEntry(parentComment.entry, req.userId)) {
      return res.status(403).json({ error: 'You do not have permission to reply to this comment' });
    }

    const reply = await prisma.comment.create({
      data: {
        content,
        entryId: parentComment.entryId,
        userId: req.userId,
        parentId
      },
      include: {
        user: {
          select: {
            id: true,
            email: true
          }
        }
      }
    });

    res.status(201).json(reply);
  } catch (error) {
    console.error('Error creating reply:', error);
    res.status(500).json({ error: 'Could not create reply' });
  }
});

app.delete('/comments/:id', authenticateToken, async (req, res) => {
  const commentId = Number(req.params.id);

  try {
    const comment = await prisma.comment.findUnique({
      where: {
        id: commentId
      },
      include: {
        entry: true
      }
    });

    if (!comment) {
      return res.status(404).json({ error: 'Comment not found' });
    }

    const isCommentOwner = comment.userId === req.userId;
    const isEntryOwner = comment.entry.userId === req.userId;

    if (!isCommentOwner && !isEntryOwner) {
      return res.status(403).json({ error: 'You do not have permission to delete this comment' });
    }

    await prisma.comment.delete({
      where: {
        id: commentId
      }
    });

    res.json({ message: 'Comment deleted successfully' });
  } catch (error) {
    console.error('Error deleting comment:', error);
    res.status(500).json({ error: 'Could not delete comment' });
  }
});

// -------------------------
// RATING ROUTES
// -------------------------

app.post('/entries/:id/ratings', authenticateToken, async (req, res) => {
  const entryId = Number(req.params.id);
  const value = Number(req.body.value);

  if (!Number.isInteger(value) || value < 1 || value > 5) {
    return res.status(400).json({ error: 'Rating value must be an integer between 1 and 5' });
  }

  try {
    const entry = await prisma.entry.findUnique({
      where: {
        id: entryId
      }
    });

    if (!entry) {
      return res.status(404).json({ error: 'Entry not found' });
    }

    if (entry.visibility !== 'PUBLIC') {
      return res.status(403).json({ error: 'Only public entries can be rated' });
    }

    if (entry.userId === req.userId) {
      return res.status(400).json({ error: 'You cannot rate your own entry' });
    }

    const rating = await prisma.rating.upsert({
      where: {
        userId_entryId: {
          userId: req.userId,
          entryId
        }
      },
      update: {
        value
      },
      create: {
        value,
        userId: req.userId,
        entryId
      }
    });

    const stats = await prisma.rating.aggregate({
      where: {
        entryId
      },
      _avg: {
        value: true
      },
      _count: {
        value: true
      }
    });

    res.json({
      message: 'Rating saved successfully',
      rating,
      averageRating: stats._avg.value ? Number(stats._avg.value.toFixed(2)) : 0,
      ratingsCount: stats._count.value
    });
  } catch (error) {
    console.error('Error saving rating:', error);
    res.status(500).json({ error: 'Could not save rating' });
  }
});

app.get('/entries/:id/ratings', async (req, res) => {
  const entryId = Number(req.params.id);

  try {
    const stats = await prisma.rating.aggregate({
      where: {
        entryId
      },
      _avg: {
        value: true
      },
      _count: {
        value: true
      }
    });

    res.json({
      averageRating: stats._avg.value ? Number(stats._avg.value.toFixed(2)) : 0,
      ratingsCount: stats._count.value
    });
  } catch (error) {
    console.error('Error fetching rating stats:', error);
    res.status(500).json({ error: 'Could not fetch rating stats' });
  }
});

app.get('/entries/:id/ratings/me', authenticateToken, async (req, res) => {
  const entryId = Number(req.params.id);

  try {
    const rating = await prisma.rating.findUnique({
      where: {
        userId_entryId: {
          userId: req.userId,
          entryId
        }
      }
    });

    res.json({
      value: rating?.value || null
    });
  } catch (error) {
    console.error('Error fetching user rating:', error);
    res.status(500).json({ error: 'Could not fetch user rating' });
  }
});

// -------------------------
// SERVER
// -------------------------

app.listen(PORT, () => {
  console.log(`🚀 Sueñarium API running on http://localhost:${PORT}`);
});