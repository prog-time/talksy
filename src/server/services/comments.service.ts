import { prisma } from '../config/prisma.js';

import type { CreateCommentInput, UpdateCommentDto } from '../types.js';

const USER_PUBLIC_SELECT = {
  id: true,
  displayName: true,
  avatarUrl: true,
  role: true,
} as const;

const getAll = async (siteId: string, page: number = 1, limit: number = 20, userId?: string, pageId?: string) => {
  const where = { siteId, status: 'VISIBLE' as const, ...(pageId !== undefined ? { pageId } : {}) };
  const [allComments, total] = await Promise.all([
    prisma.comment.findMany({
      where,
      include: { user: { select: USER_PUBLIC_SELECT } },
      orderBy: { createdAt: 'asc' },
    }),
    prisma.comment.count({ where: { ...where, parentId: null } }),
  ]);

  const commentIds = allComments.map((c) => c.id);

  // Fetch vote aggregates and current user's votes in parallel
  const [voteAggregates, userVotes] = await Promise.all([
    prisma.commentVote.groupBy({
      by: ['commentId'],
      where: { commentId: { in: commentIds } },
      _sum: { value: true },
    }),
    userId
      ? prisma.commentVote.findMany({
          where: { commentId: { in: commentIds }, userId },
          select: { commentId: true, value: true },
        })
      : Promise.resolve([]),
  ]);

  const scoreMap = new Map(voteAggregates.map((v) => [v.commentId, v._sum.value ?? 0]));
  const userVoteMap = new Map(userVotes.map((v) => [v.commentId, v.value]));

  // Build nested tree from flat list
  type CommentWithUser = (typeof allComments)[number];
  type CommentNode = CommentWithUser & { replies: CommentNode[]; score: number; userVote: number | null };
  const map = new Map<string, CommentNode>();

  for (const c of allComments) {
    map.set(c.id, {
      ...c,
      replies: [],
      score: scoreMap.get(c.id) ?? 0,
      userVote: userVoteMap.get(c.id) ?? null,
    });
  }

  const roots: CommentNode[] = [];

  for (const c of allComments) {
    const node = map.get(c.id)!;
    const parent = c.parentId ? map.get(c.parentId) : undefined;

    if (parent) {
      parent.replies.push(node);
    } else if (!c.parentId) {
      roots.push(node);
    }
  }

  const comments = roots.slice((page - 1) * limit, page * limit);
  return { comments, total };
};

const getById = async (id: string) => {
  return prisma.comment.findUnique({
    where: { id },
    include: { user: { select: USER_PUBLIC_SELECT } },
  });
};

const create = async (data: CreateCommentInput) => {
  const comment = await prisma.comment.create({
    data: {
      body: data.body.trim(),
      siteId: data.siteId,
      pageId: data.pageId,
      userId: data.userId,
      parentId: data.parentId,
    },
    include: { user: { select: USER_PUBLIC_SELECT } },
  });

  return { ...comment, score: 0, userVote: null };
};

const update = async (id: string, data: UpdateCommentDto) => {
  return prisma.comment.update({
    where: { id },
    data: { body: data.body?.trim() },
    include: { user: { select: USER_PUBLIC_SELECT } },
  });
};

const remove = async (id: string): Promise<void> => {
  await prisma.comment.delete({ where: { id } });
};

const vote = async (commentId: string, userId: string, value: number) => {
  if (value === 0) {
    // Remove vote
    await prisma.commentVote.deleteMany({
      where: { commentId, userId },
    });
  } else {
    // Upsert vote (1 or -1)
    await prisma.commentVote.upsert({
      where: { commentId_userId: { commentId, userId } },
      update: { value },
      create: { commentId, userId, value },
    });
  }

  // Return new score
  const aggregate = await prisma.commentVote.aggregate({
    where: { commentId },
    _sum: { value: true },
  });

  return { score: aggregate._sum.value ?? 0 };
};

export const commentsService = { getAll, getById, create, update, remove, vote };
