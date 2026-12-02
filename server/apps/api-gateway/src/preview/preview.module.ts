import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { PreviewController } from './preview.controller';

/** TODO(preview-data): temporary module for fake sample data; remove once every route has a real service. */
@Module({ imports: [AuthModule], controllers: [PreviewController] })
export class PreviewModule {}
