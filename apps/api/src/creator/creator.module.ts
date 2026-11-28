import { Module } from '@nestjs/common';
import { CreatorController, ProfileController } from './creator.controller';
import { CreatorService } from './creator.service';
import { PayoutsService } from './payouts.service';
import { ProfileService } from './profile.service';

/**
 * Creator profiles, creator prompt submission + review pipeline, earnings, payouts (design §5.6),
 * plus the profile summary / settings / support endpoints (§5.1, spec §7.11).
 *
 * Wave 3 (admin): import CreatorModule and inject PayoutsService → `approve(id, adminId)`,
 * `reject(id, adminId, reason)` (returns the earnings to available), `markPaid(id, adminId)`.
 * Notification preferences for delivery: `isNotificationEnabled()` from `./settings`.
 */
@Module({
  controllers: [CreatorController, ProfileController],
  providers: [CreatorService, PayoutsService, ProfileService],
  exports: [CreatorService, PayoutsService],
})
export class CreatorModule {}
