import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';

import { AuditLogItem, PlatformDataService } from '../../auth/services/platform-data.service';

@Component({
  selector: 'app-super-admin-audit',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="mn-sa-audit-grid">
      <div class="mn-sa-card">
        <div class="mn-sa-card-head">
          <div>
            <h3>System Health &amp; Services</h3>
            <p>Live platform backend services.</p>
          </div>
        </div>

        <div class="mn-sa-health-list">
          @for (svc of services; track svc.name) {
            <div class="mn-sa-health-row">
              <div>
                <strong>{{ svc.name }}</strong>
                <span>{{ svc.detail }}</span>
              </div>
              <span class="mn-sa-status is-active">{{ svc.status }}</span>
            </div>
          }
        </div>
      </div>

      <div class="mn-sa-card">
        <div class="mn-sa-card-head">
          <div>
            <h3>Security &amp; Audit Logs</h3>
            <p>Live administrative and authentication events from PostgreSQL.</p>
          </div>
        </div>

        <div class="mn-sa-audit-list">
          @for (entry of logs; track entry.id) {
            <div class="mn-sa-audit-item">
              <div class="mn-sa-audit-top">
                <span class="mn-sa-sev is-info">{{ entry.resource }}</span>
                <span class="mn-sa-audit-time">{{ entry.createdAt | date: 'short' }}</span>
              </div>
              <p class="mn-sa-audit-action">{{ entry.action }}</p>
              <div class="mn-sa-audit-meta">
                <span>Actor: {{ entry.actor?.email || 'System' }}</span>
                <span>Org: {{ entry.organization?.name || 'Platform' }}</span>
              </div>
            </div>
          } @empty {
            <p class="mn-sa-empty">No audit logs recorded yet.</p>
          }
        </div>
      </div>
    </div>
  `,
})
export class SuperAdminAuditComponent implements OnInit {
  readonly services = [
    { name: 'NestJS REST API', detail: 'Port 3000 • /api/v1', status: 'Online' },
    { name: 'PostgreSQL + Prisma', detail: 'Multi-tenant isolation active', status: 'Connected' },
    { name: 'JWT + Refresh Rotation', detail: 'Token family reuse protection', status: 'Active' },
  ];

  constructor(private readonly platformData: PlatformDataService) {}

  ngOnInit(): void {
    void this.platformData.loadAuditLogsFromApi();
  }

  get logs(): AuditLogItem[] {
    return this.platformData.auditLogs();
  }
}
