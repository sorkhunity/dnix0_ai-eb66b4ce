export type UserRole = "owner" | "admin" | "member";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  interest?: string;
  skillLevel?: string;
  subscriptionPlan?: string;
  status: "active" | "suspended";
  created_at: string;
}

export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  duration: string;
  videoUrl: string;
  checklistItems: string[];
}

export interface Course {
  id: string;
  title: string;
  description: string;
  coverImage: string;
  category: string;
  level: string;
  lessonsCount: number;
  progress?: number; // 0 - 100
  completedLessons?: string[]; // lesson ids
}

export interface PromptItem {
  id: string;
  title: string;
  category: string;
  content: string;
  author: string;
  likes: number;
}

export interface PurchaseOrder {
  id: string;
  userEmail: string;
  userName: string;
  planName: string;
  price: number;
  currency: string;
  status: "pending" | "approved" | "rejected";
  note?: string;
  date: string;
}

export interface ContentItem {
  id: string;
  kind: "text" | "announcement" | "article";
  title: string;
  body: string;
  status: "draft" | "published";
  created_at: string;
}
