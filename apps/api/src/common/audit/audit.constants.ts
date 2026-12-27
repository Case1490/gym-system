export const AUDIT_METADATA_KEY = 'gymcore:audit';

export interface AuditMetadata {
  action: string;
  entityType: string;
}
