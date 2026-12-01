import type { LearningRole } from './types';

export interface PortalRoleLearningApi {
  loadRole(signal: AbortSignal): Promise<LearningRole | null>;
}
