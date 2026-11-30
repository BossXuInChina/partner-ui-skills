export type LearningLevel = 'beginner' | 'working';

export interface LearningCourse {
  id: string;
  title: string;
  duration: string;
  summary: string;
}

export interface LearningRole {
  title: string;
  description: string;
  courses: Record<LearningLevel, LearningCourse[]>;
}
