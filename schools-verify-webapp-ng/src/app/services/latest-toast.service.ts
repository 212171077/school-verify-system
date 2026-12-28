import { Injectable } from '@angular/core';
import { MessageService, ToastMessageOptions } from 'primeng/api';

/**
 * Product pages show the outcome of the latest action rather than stacking
 * expired-in-context feedback from earlier actions. Keep each service local
 * to its existing page/toast instance, so navigation and demo pages are unaffected.
 */
@Injectable()
export class LatestToastService extends MessageService {
  override add(message: ToastMessageOptions): void {
    if (!message) return;
    // All product toast hosts use "tst", including callers that omit the key.
    const latest = { ...message, key: message.key ?? 'tst' };
    super.clear(latest.key);
    super.add(latest);
  }

  override addAll(messages: ToastMessageOptions[]): void {
    if (messages?.length) this.add(messages[messages.length - 1]);
  }
}

export const LATEST_TOAST_PROVIDER = { provide: MessageService, useClass: LatestToastService };
