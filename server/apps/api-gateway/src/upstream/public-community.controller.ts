import { Controller, Get, Inject, Param, Query, Res } from '@nestjs/common';
import type { Response } from 'express';
import { CORE_TRIP_UPSTREAM, type UpstreamClient } from './upstream.types';

/**
 * Read-only community feed for visitors who are not signed in. No user header is forwarded, so the core
 * service returns the posts without per-viewer state (hasLiked/hasSaved are false). Every action
 * (like, save, comment, post, report) stays behind the authenticated /community routes.
 */
@Controller('api/v1/public/community')
export class PublicCommunityController {
  constructor(
    @Inject(CORE_TRIP_UPSTREAM) private readonly core: UpstreamClient,
  ) {}

  @Get('posts')
  async listPosts(
    @Query('limit') limit: string | undefined,
    @Query('offset') offset: string | undefined,
    @Res() response: Response,
  ): Promise<void> {
    const query = new URLSearchParams();
    if (limit && /^\d{1,3}$/.test(limit)) query.set('limit', limit);
    if (offset && /^\d{1,6}$/.test(offset)) query.set('offset', offset);
    const upstream = await this.core.request({
      method: 'GET',
      path: `/api/v1/community/posts${query.size ? `?${query}` : ''}`,
      headers: {},
    });
    response.status(upstream.status).json(upstream.body);
  }

  @Get('posts/:postId/comments')
  async listComments(
    @Param('postId') postId: string,
    @Res() response: Response,
  ): Promise<void> {
    const upstream = await this.core.request({
      method: 'GET',
      path: `/api/v1/community/posts/${encodeURIComponent(postId)}/comments`,
      headers: {},
    });
    response.status(upstream.status).json(upstream.body);
  }
}
