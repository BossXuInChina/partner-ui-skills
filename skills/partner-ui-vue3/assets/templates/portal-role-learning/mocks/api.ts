import type { PortalRoleLearningApi } from '../api';
import type { LearningRole } from '../types';

export const demoRole: LearningRole = {
  title: '销售经理',
  description: '按学习级别查看课程，了解岗位能力和学习目标。',
  courses: {
    beginner: [
      { id: 'network-intro', title: '数通网络安全基础', duration: '20 分钟',
        summary: '了解园区网络的安全需求和基础能力。' },
      { id: 'service-intro', title: '企业服务与软件入门', duration: '25 分钟',
        summary: '识别企业服务场景与常见客户需求。' },
    ],
    working: [
      { id: 'network-design', title: '园区网络方案设计', duration: '35 分钟',
        summary: '将客户需求整理成可验证的网络方案。' },
    ],
  },
};

export const demoApi: PortalRoleLearningApi = {
  async loadRole(signal) {
    signal.throwIfAborted();
    return demoRole;
  },
};

export function createPortalRoleLearningMockApi(): PortalRoleLearningApi {
  return demoApi;
}
