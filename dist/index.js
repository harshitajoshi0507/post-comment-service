"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const zod_1 = require("zod");
const prisma_1 = require("./generated/prisma");
const app = (0, express_1.default)();
const prisma = new prisma_1.PrismaClient();
app.use(express_1.default.json());
app.use((0, cors_1.default)());
app.use((0, helmet_1.default)());
app.use((0, morgan_1.default)('dev'));
// Schemas
const createPostSchema = zod_1.z.object({
    title: zod_1.z.string().min(1).max(140),
    content: zod_1.z.string().min(1),
    authorName: zod_1.z.string().min(1),
});
const createCommentSchema = zod_1.z.object({
    content: zod_1.z.string().min(1),
    authorName: zod_1.z.string().min(1),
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
    }
    catch (err) {
        next(err);
    }
});
app.get('/api/posts', async (req, res, next) => {
    try {
        const limit = Math.min(parseInt(String(req.query.limit ?? '20'), 10) || 20, 50);
        const cursor = String(req.query.cursor ?? '');
        const [cursorCreatedAt, cursorId] = cursor ? cursor.split('|') : [];
        const where = {};
        const orderBy = [{ createdAt: 'desc' }, { id: 'desc' }];
        const results = await prisma.post.findMany({
            take: limit + 1,
            where,
            orderBy,
            cursor: cursorId && cursorCreatedAt ? { createdAt_id: { createdAt: new Date(cursorCreatedAt), id: cursorId } } : undefined,
            skip: cursor ? 1 : 0,
            select: { id: true, title: true, authorName: true, createdAt: true, updatedAt: true },
        });
        let nextCursor = null;
        if (results.length > limit) {
            const next = results.pop();
            nextCursor = `${next.createdAt.toISOString()}|${next.id}`;
        }
        res.json({ items: results, nextCursor });
    }
    catch (err) {
        next(err);
    }
});
app.get('/api/posts/:id', async (req, res, next) => {
    try {
        const post = await prisma.post.findUnique({ where: { id: req.params.id } });
        if (!post)
            return res.status(404).json({ title: 'Not Found', status: 404 });
        res.json(post);
    }
    catch (err) {
        next(err);
    }
});
app.delete('/api/posts/:id', async (req, res, next) => {
    try {
        await prisma.post.delete({ where: { id: req.params.id } });
        res.status(204).end();
    }
    catch (err) {
        next(err);
    }
});
// Comments
app.post('/api/posts/:id/comments', async (req, res, next) => {
    try {
        const body = createCommentSchema.parse(req.body);
        const post = await prisma.post.findUnique({ where: { id: req.params.id } });
        if (!post)
            return res.status(404).json({ title: 'Post Not Found', status: 404 });
        const comment = await prisma.comment.create({ data: { ...body, postId: post.id } });
        res.status(201).json(comment);
    }
    catch (err) {
        next(err);
    }
});
app.get('/api/posts/:id/comments', async (req, res, next) => {
    try {
        const post = await prisma.post.findUnique({ where: { id: req.params.id } });
        if (!post)
            return res.status(404).json({ title: 'Post Not Found', status: 404 });
        const limit = Math.min(parseInt(String(req.query.limit ?? '20'), 10) || 20, 50);
        const cursor = String(req.query.cursor ?? '');
        const [cursorCreatedAt, cursorId] = cursor ? cursor.split('|') : [];
        const results = await prisma.comment.findMany({
            where: { postId: post.id },
            orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
            take: limit + 1,
            cursor: cursorId && cursorCreatedAt ? { createdAt_id: { createdAt: new Date(cursorCreatedAt), id: cursorId } } : undefined,
            skip: cursor ? 1 : 0,
        });
        let nextCursor = null;
        if (results.length > limit) {
            const next = results.pop();
            nextCursor = `${next.createdAt.toISOString()}|${next.id}`;
        }
        res.json({ items: results, nextCursor });
    }
    catch (err) {
        next(err);
    }
});
// Error handler
app.use((err, _req, res, _next) => {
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
//# sourceMappingURL=index.js.map