import { SetMetadata } from '@nestjs/common';

import type { AuditMetadata } from './audit.constants';
import { AUDIT_METADATA_KEY } from './audit.constants';

export function Audit(metadata: AuditMetadata): MethodDecorator {
  return SetMetadata(AUDIT_METADATA_KEY, metadata);
}
