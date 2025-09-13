"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
var express_1 = require("express");
var cors_1 = require("cors");
var helmet_1 = require("helmet");
var morgan_1 = require("morgan");
var zod_1 = require("zod");
var prisma_1 = require("./generated/prisma");
var app = (0, express_1.default)();
var prisma = new prisma_1.PrismaClient();
app.use(express_1.default.json());
app.use((0, cors_1.default)());
app.use((0, helmet_1.default)());
app.use((0, morgan_1.default)('dev'));
// Schemas
var createPostSchema = zod_1.z.object({
    title: zod_1.z.string().min(1).max(140),
    content: zod_1.z.string().min(1),
    authorName: zod_1.z.string().min(1),
});
var createCommentSchema = zod_1.z.object({
    content: zod_1.z.string().min(1),
    authorName: zod_1.z.string().min(1),
});
// Health
app.get('/api/health', function (_req, res) {
    res.json({ status: 'ok' });
});
// Posts
app.post('/api/posts', function (req, res, next) { return __awaiter(void 0, void 0, void 0, function () {
    var body, post, err_1;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                _a.trys.push([0, 2, , 3]);
                body = createPostSchema.parse(req.body);
                return [4 /*yield*/, prisma.post.create({ data: body })];
            case 1:
                post = _a.sent();
                res.status(201).json(post);
                return [3 /*break*/, 3];
            case 2:
                err_1 = _a.sent();
                next(err_1);
                return [3 /*break*/, 3];
            case 3: return [2 /*return*/];
        }
    });
}); });
app.get('/api/posts', function (req, res, next) { return __awaiter(void 0, void 0, void 0, function () {
    var limit, cursor, _a, cursorCreatedAt, cursorId, where, orderBy, results, nextCursor, next_1, err_2;
    var _b, _c;
    return __generator(this, function (_d) {
        switch (_d.label) {
            case 0:
                _d.trys.push([0, 2, , 3]);
                limit = Math.min(parseInt(String((_b = req.query.limit) !== null && _b !== void 0 ? _b : '20'), 10) || 20, 50);
                cursor = String((_c = req.query.cursor) !== null && _c !== void 0 ? _c : '');
                _a = cursor ? cursor.split('|') : [], cursorCreatedAt = _a[0], cursorId = _a[1];
                where = {};
                orderBy = [{ createdAt: 'desc' }, { id: 'desc' }];
                return [4 /*yield*/, prisma.post.findMany({
                        take: limit + 1,
                        where: where,
                        orderBy: orderBy,
                        cursor: cursorId && cursorCreatedAt ? { createdAt_id: { createdAt: new Date(cursorCreatedAt), id: cursorId } } : undefined,
                        skip: cursor ? 1 : 0,
                        select: { id: true, title: true, authorName: true, createdAt: true, updatedAt: true },
                    })];
            case 1:
                results = _d.sent();
                nextCursor = null;
                if (results.length > limit) {
                    next_1 = results.pop();
                    nextCursor = "".concat(next_1.createdAt.toISOString(), "|").concat(next_1.id);
                }
                res.json({ items: results, nextCursor: nextCursor });
                return [3 /*break*/, 3];
            case 2:
                err_2 = _d.sent();
                next(err_2);
                return [3 /*break*/, 3];
            case 3: return [2 /*return*/];
        }
    });
}); });
app.get('/api/posts/:id', function (req, res, next) { return __awaiter(void 0, void 0, void 0, function () {
    var post, err_3;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                _a.trys.push([0, 2, , 3]);
                return [4 /*yield*/, prisma.post.findUnique({ where: { id: req.params.id } })];
            case 1:
                post = _a.sent();
                if (!post)
                    return [2 /*return*/, res.status(404).json({ title: 'Not Found', status: 404 })];
                res.json(post);
                return [3 /*break*/, 3];
            case 2:
                err_3 = _a.sent();
                next(err_3);
                return [3 /*break*/, 3];
            case 3: return [2 /*return*/];
        }
    });
}); });
app.delete('/api/posts/:id', function (req, res, next) { return __awaiter(void 0, void 0, void 0, function () {
    var err_4;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                _a.trys.push([0, 2, , 3]);
                return [4 /*yield*/, prisma.post.delete({ where: { id: req.params.id } })];
            case 1:
                _a.sent();
                res.status(204).end();
                return [3 /*break*/, 3];
            case 2:
                err_4 = _a.sent();
                next(err_4);
                return [3 /*break*/, 3];
            case 3: return [2 /*return*/];
        }
    });
}); });
// Comments
app.post('/api/posts/:id/comments', function (req, res, next) { return __awaiter(void 0, void 0, void 0, function () {
    var body, post, comment, err_5;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                _a.trys.push([0, 3, , 4]);
                body = createCommentSchema.parse(req.body);
                return [4 /*yield*/, prisma.post.findUnique({ where: { id: req.params.id } })];
            case 1:
                post = _a.sent();
                if (!post)
                    return [2 /*return*/, res.status(404).json({ title: 'Post Not Found', status: 404 })];
                return [4 /*yield*/, prisma.comment.create({ data: __assign(__assign({}, body), { postId: post.id }) })];
            case 2:
                comment = _a.sent();
                res.status(201).json(comment);
                return [3 /*break*/, 4];
            case 3:
                err_5 = _a.sent();
                next(err_5);
                return [3 /*break*/, 4];
            case 4: return [2 /*return*/];
        }
    });
}); });
app.get('/api/posts/:id/comments', function (req, res, next) { return __awaiter(void 0, void 0, void 0, function () {
    var post, limit, cursor, _a, cursorCreatedAt, cursorId, results, nextCursor, next_2, err_6;
    var _b, _c;
    return __generator(this, function (_d) {
        switch (_d.label) {
            case 0:
                _d.trys.push([0, 3, , 4]);
                return [4 /*yield*/, prisma.post.findUnique({ where: { id: req.params.id } })];
            case 1:
                post = _d.sent();
                if (!post)
                    return [2 /*return*/, res.status(404).json({ title: 'Post Not Found', status: 404 })];
                limit = Math.min(parseInt(String((_b = req.query.limit) !== null && _b !== void 0 ? _b : '20'), 10) || 20, 50);
                cursor = String((_c = req.query.cursor) !== null && _c !== void 0 ? _c : '');
                _a = cursor ? cursor.split('|') : [], cursorCreatedAt = _a[0], cursorId = _a[1];
                return [4 /*yield*/, prisma.comment.findMany({
                        where: { postId: post.id },
                        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
                        take: limit + 1,
                        cursor: cursorId && cursorCreatedAt ? { createdAt_id: { createdAt: new Date(cursorCreatedAt), id: cursorId } } : undefined,
                        skip: cursor ? 1 : 0,
                    })];
            case 2:
                results = _d.sent();
                nextCursor = null;
                if (results.length > limit) {
                    next_2 = results.pop();
                    nextCursor = "".concat(next_2.createdAt.toISOString(), "|").concat(next_2.id);
                }
                res.json({ items: results, nextCursor: nextCursor });
                return [3 /*break*/, 4];
            case 3:
                err_6 = _d.sent();
                next(err_6);
                return [3 /*break*/, 4];
            case 4: return [2 /*return*/];
        }
    });
}); });
// Error handler
app.use(function (err, _req, res, _next) {
    if ((err === null || err === void 0 ? void 0 : err.name) === 'ZodError') {
        return res.status(400).json({ title: 'Validation Error', status: 400, detail: err.errors });
    }
    console.error(err);
    res.status(500).json({ title: 'Internal Server Error', status: 500 });
});
var port = process.env.PORT || 3000;
app.listen(port, function () {
    // eslint-disable-next-line no-console
    console.log("API listening on http://localhost:".concat(port));
});
