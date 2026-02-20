import { commentsController } from '../controllers/comments.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { optionalAuthMiddleware } from '../middleware/optionalAuth.middleware.js';

import type { FastifyInstance } from 'fastify';
import type { GetCommentsQuery, CreateCommentDto, UpdateCommentDto, VoteCommentDto } from '../types.js';

const getCommentsSchema = {
  querystring: {
    type: 'object',
    required: ['siteId'],
    properties: {
      siteId: { type: 'string', format: 'uuid' },
      pageId: { type: 'string', maxLength: 500 },
      page: { type: 'integer', minimum: 1, default: 1 },
      limit: { type: 'integer', minimum: 1, maximum: 100, default: 20 },
    },
    additionalProperties: false,
  },
};

const createCommentSchema = {
  body: {
    type: 'object',
    required: ['body', 'siteId'],
    properties: {
      body: { type: 'string', minLength: 1, maxLength: 2000 },
      siteId: { type: 'string', format: 'uuid' },
      pageId: { type: 'string', maxLength: 500 },
      parentId: { type: 'string', format: 'uuid' },
    },
    additionalProperties: false,
  },
};

const updateCommentSchema = {
  body: {
    type: 'object',
    properties: {
      body: { type: 'string', minLength: 1, maxLength: 2000 },
    },
    additionalProperties: false,
  },
};

const voteCommentSchema = {
  params: {
    type: 'object',
    required: ['id'],
    properties: {
      id: { type: 'string', format: 'uuid' },
    },
    additionalProperties: false,
  },
  body: {
    type: 'object',
    required: ['value'],
    properties: {
      value: { type: 'integer', minimum: -1, maximum: 1 },
    },
    additionalProperties: false,
  },
};

export default async function commentsRoutes(fastify: FastifyInstance): Promise<void> {
  fastify.get<{ Querystring: GetCommentsQuery }>('/api/comments', {
    preHandler: [optionalAuthMiddleware],
    schema: getCommentsSchema,
  }, commentsController.getAll);

  fastify.post<{ Body: CreateCommentDto }>('/api/comments', {
    preHandler: [authMiddleware],
    schema: createCommentSchema,
  }, commentsController.create);

  fastify.put<{ Params: { id: string }; Body: UpdateCommentDto }>('/api/comments/:id', {
    preHandler: [authMiddleware],
    schema: updateCommentSchema,
  }, commentsController.update);

  fastify.delete<{ Params: { id: string } }>('/api/comments/:id', {
    preHandler: [authMiddleware],
  }, commentsController.remove);

  fastify.post<{ Params: { id: string }; Body: VoteCommentDto }>('/api/comments/:id/vote', {
    preHandler: [authMiddleware],
    schema: voteCommentSchema,
  }, commentsController.vote);
}
