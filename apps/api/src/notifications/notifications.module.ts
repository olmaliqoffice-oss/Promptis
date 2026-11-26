import { Global, Module } from '@nestjs/common';
import { NotificationsService } from './notifications.service';

/**
 * Notifications (wave 2: onboarding/home/search/notifications agent).
 * Global so studio/prompts/creator/wallet can inject NotificationsService without imports.
 */
@Global()
@Module({
  controllers: [],
  providers: [NotificationsService],
  exports: [NotificationsService],
})
export class NotificationsModule {}
