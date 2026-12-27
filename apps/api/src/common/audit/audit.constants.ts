export const AUDIT_METADATA_KEY = 'gymcore:audit';

export interface AuditMetadata {
  action: string;
  entityType: string;
  /**
   * Opt-in: persist the handler's response as `afterData`. Default false —
   * audit_logs is a long-lived, broadly-queried table, so a response DTO is
   * only snapshotted when the caller has confirmed it carries no sensitive
   * fields (password hashes, health data, tokens).
   */
  captureResult?: boolean;
}
