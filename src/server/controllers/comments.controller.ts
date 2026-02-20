import { commentsService } from '../services/comments.service.js';

import type { FastifyRequest, FastifyReply } from 'fastify';
import type { CreateCommentDto, UpdateCommentDto, GetCommentsQuery, VoteCommentDto } from '../types.js';

const getAll = async (
  req: FastifyRequest<{ Querystring: GetCommentsQuery }>,
  reply: FastifyReply,
): Promise<void> => {
  const { siteId, pageId, page = 1, limit = 20 } = req.query;
  const userId = req.user?.userId;
  const result = await commentsService.getAll(siteId, page, limit, userId, pageId);
  reply.send({ data: result.comments, meta: { total: result.total, page, limit } });
};

const create = async (
  req: FastifyRequest<{ Body: CreateCommentDto }>,
  reply: FastifyReply,
): Promise<void> => {
  const comment = await commentsService.create({
    ...req.body,
    userId: req.user.userId,
  });
  reply.status(201).send({ data: comment });
};

const update = async (
  req: FastifyRequest<{ Params: { id: string }; Body: UpdateCommentDto }>,
  reply: FastifyReply,
): Promise<void> => {
  const comment = await commentsService.getById(req.params.id);

  if (!comment) {
    reply.status(404).send({ error: { message: 'Comment not found' } });
    return;
  }

  if (comment.userId !== req.user.userId) {
    reply.status(403).send({ error: { message: 'Forbidden' } });
    return;
  }

  const updated = await commentsService.update(req.params.id, req.body);
  reply.send({ data: updated });
};

const remove = async (
  req: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply,
): Promise<void> => {
  const comment = await commentsService.getById(req.params.id);

  if (!comment) {
    reply.status(404).send({ error: { message: 'Comment not found' } });
    return;
  }

  if (comment.userId !== req.user.userId && req.user.role !== 'ADMIN') {
    reply.status(403).send({ error: { message: 'Forbidden' } });
    return;
  }

  await commentsService.remove(req.params.id);
  reply.status(204).send();
};

const vote = async (
  req: FastifyRequest<{ Params: { id: string }; Body: VoteCommentDto }>,
  reply: FastifyReply,
): Promise<void> => {
  const comment = await commentsService.getById(req.params.id);

  if (!comment) {
    reply.status(404).send({ error: { message: 'Comment not found' } });
    return;
  }

  const result = await commentsService.vote(req.params.id, req.user.userId, req.body.value);
  reply.send({ data: result });
};

export const commentsController = { getAll, create, update, remove, vote };
