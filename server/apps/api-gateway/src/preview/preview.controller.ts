import { Controller, Get, UseGuards } from '@nestjs/common';
import { getCorrelationId } from '@roadtrip/observability';
import { CapabilityGuard, RequireCapability } from '../auth/capability.guard';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard';
import { RateLimit } from '../security/rate-limit.types';
import {
  adminAffiliates,
  adminFinance,
  collections,
  partnerAnalytics,
  partnerBilling,
  partnerCampaigns,
  partnerReviews,
  travelBooks,
  travelerBilling,
} from './preview-data';

/**
 * TODO(preview-data): read-only endpoints that return FAKE sample data for screens whose real service is not built
 * yet. `meta.preview` is true on every response so the UI can label it. Swap each route for its real service and
 * delete it here (docs/TODO-preview-data.md lists them). Same auth and role rules as the real routes will need.
 */
@Controller('api/v1/preview')
@UseGuards(SupabaseAuthGuard, CapabilityGuard)
@RateLimit('authenticated')
export class PreviewController {
  @Get('me/travel-books')
  travelBooks() {
    return sample(travelBooks);
  }

  @Get('me/collections')
  collections() {
    return sample(collections);
  }

  @Get('me/billing')
  travelerBilling() {
    return sample(travelerBilling);
  }

  @Get('partner/campaigns')
  @RequireCapability('partner.access')
  partnerCampaigns() {
    return sample(partnerCampaigns);
  }

  @Get('partner/reviews')
  @RequireCapability('partner.access')
  partnerReviews() {
    return sample(partnerReviews);
  }

  @Get('partner/analytics')
  @RequireCapability('partner.access')
  partnerAnalytics() {
    return sample(partnerAnalytics);
  }

  @Get('partner/billing')
  @RequireCapability('partner.access')
  partnerBilling() {
    return sample(partnerBilling);
  }

  @Get('admin/affiliates')
  @RequireCapability('admin.access')
  adminAffiliates() {
    return sample(adminAffiliates);
  }

  @Get('admin/finance')
  @RequireCapability('admin.access')
  adminFinance() {
    return sample(adminFinance);
  }
}

function sample<T>(data: T) {
  return {
    data,
    meta: { correlationId: getCorrelationId() ?? '', preview: true },
  };
}
