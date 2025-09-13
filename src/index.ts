import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { z } from 'zod';
import { PrismaClient } from './generated/prisma';

const app = express();
const prisma = new PrismaClient();

app.use(express.json());
app.use(cors());
app.use(helmet());
app.use(morgan('dev'));

// Schemas
const createPostSchema = z.object({
  title: z.string().min(1).max(140),
  content: z.string().min(1),
  authorName: z.string().min(1),
});

const createCommentSchema = z.object({
  content: z.string().min(1),
  authorName: z.string().min(1),
});

// Health
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// Posts
app.post('/api/posts', async (req, res, next) => {
  try {
    const body = createPostSchema.parse(req.body);
    const post = await prisma.post.create({ data: body });
    res.status(201).json(post);
  } catch (err) {
    next(err);
  }
});

app.get('/api/posts', async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(String(req.query.limit ?? '20'), 10) || 20, 50);
    const cursor = String(req.query.cursor ?? '');
    const [cursorCreatedAt, cursorId] = cursor ? cursor.split('|') : [];
    const where = {} as any;
    const orderBy = [{ createdAt: 'desc' as const }, { id: 'desc' as const }];

    const results = await prisma.post.findMany({
      take: limit + 1,
      where,
      orderBy,
      cursor: cursorId && cursorCreatedAt ? { createdAt_id: { createdAt: new Date(cursorCreatedAt), id: cursorId } } as any : undefined,
      skip: cursor ? 1 : 0,
      select: { id: true, title: true, authorName: true, createdAt: true, updatedAt: true },
    });

    let nextCursor: string | null = null;
    if (results.length > limit) {
      const next = results.pop()!;
      nextCursor = `${next.createdAt.toISOString()}|${next.id}`;
    }
    res.json({ items: results, nextCursor });
  } catch (err) {
    next(err);
  }
});

app.get('/api/posts/:id', async (req, res, next) => {
  try {
    const post = await prisma.post.findUnique({ where: { id: req.params.id } });
    if (!post) return res.status(404).json({ title: 'Not Found', status: 404 });
    res.json(post);
  } catch (err) {
    next(err);
  }
});

app.delete('/api/posts/:id', async (req, res, next) => {
  try {
    await prisma.post.delete({ where: { id: req.params.id } });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

// Comments
app.post('/api/posts/:id/comments', async (req, res, next) => {
  try {
    const body = createCommentSchema.parse(req.body);
    const post = await prisma.post.findUnique({ where: { id: req.params.id } });
    if (!post) return res.status(404).json({ title: 'Post Not Found', status: 404 });
    const comment = await prisma.comment.create({ data: { ...body, postId: post.id } });
    res.status(201).json(comment);
  } catch (err) {
    next(err);
  }
});

app.get('/api/posts/:id/comments', async (req, res, next) => {
  try {
    const post = await prisma.post.findUnique({ where: { id: req.params.id } });
    if (!post) return res.status(404).json({ title: 'Post Not Found', status: 404 });
    const limit = Math.min(parseInt(String(req.query.limit ?? '20'), 10) || 20, 50);
    const cursor = String(req.query.cursor ?? '');
    const [cursorCreatedAt, cursorId] = cursor ? cursor.split('|') : [];

    const results = await prisma.comment.findMany({
      where: { postId: post.id },
      orderBy: [{ createdAt: 'desc' as const }, { id: 'desc' as const }],
      take: limit + 1,
      cursor: cursorId && cursorCreatedAt ? { createdAt_id: { createdAt: new Date(cursorCreatedAt), id: cursorId } } as any : undefined,
      skip: cursor ? 1 : 0,
    });

    let nextCursor: string | null = null;
    if (results.length > limit) {
      const next = results.pop()!;
      nextCursor = `${next.createdAt.toISOString()}|${next.id}`;
    }
    res.json({ items: results, nextCursor });
  } catch (err) {
    next(err);
  }
});

// Error handler
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  if (err?.name === 'ZodError') {
    return res.status(400).json({ title: 'Validation Error', status: 400, detail: err.errors });
  }
  console.error(err);
  res.status(500).json({ title: 'Internal Server Error', status: 500 });
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`API listening on http://localhost:${port}`);
});


