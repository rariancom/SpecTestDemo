import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AuditLogService {
  /**
   * Logs an audit event to the console.
   * No PII must be included in eventType or details.
   */
  logEvent(eventType: string, details: Record<string, string>): void {
    console.info('[AuditLog]', eventType, details);
  }
}
