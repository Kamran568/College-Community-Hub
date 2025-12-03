
export enum UserRole {
  STUDENT = 'STUDENT',
  ADMIN = 'ADMIN'
}

export enum UserStatus {
  PENDING = 'PENDING', // Registered, needs ID upload
  IN_REVIEW = 'IN_REVIEW', // ID uploaded, waiting for admin
  VERIFIED = 'VERIFIED', // Admin approved
  REJECTED = 'REJECTED' // Admin rejected
}

export interface User {
  id: string;
  email: string;
  password?: string; // Added for mock auth
  role: UserRole;
  status: UserStatus;
  username?: string;
  usn?: string; // University Seat Number
  avatarUrl?: string;
  idCardImage?: string; // Base64 of ID card
  createdAt: number;
  // Enhanced Profile Fields
  bio?: string;
  major?: string;
  year?: string; // e.g., 'Freshman', 'Senior'
  socialLinks?: {
    linkedin?: string;
    github?: string;
    website?: string;
  };
}

export enum PostCategory {
  GENERAL = 'GENERAL',
  QUESTION = 'QUESTION',
  EVENT = 'EVENT',
  MARKETPLACE = 'MARKETPLACE',
  INTERNSHIP = 'INTERNSHIP',
  STUDY_GROUP = 'STUDY_GROUP',
  LOST_FOUND = 'LOST_FOUND'
}

export enum ReportReason {
  SPAM = 'Spam or Misleading',
  HARASSMENT = 'Harassment or Bullying',
  HATE_SPEECH = 'Hate Speech',
  VIOLENCE = 'Violence or Illegal Content',
  SCAM = 'Scam or Unauthorized Sales',
  OTHER = 'Other'
}

export interface ReportEntry {
  userId: string;
  reason: ReportReason;
  timestamp: number;
}

export interface Comment {
  id: string;
  authorId: string;
  authorName: string;
  content: string;
  createdAt: number;
  mediaUrl?: string;
  mediaType?: 'image' | 'video';
  reports: ReportEntry[];
}

export interface Post {
  id: string;
  authorId: string;
  authorName: string; // Could be 'Anonymous'
  authorAvatar?: string;
  category: PostCategory;
  title: string;
  content: string;
  price?: number; // For marketplace
  eventDate?: string; // For events
  likes: string[]; // Array of user IDs
  dislikes: string[]; // Array of user IDs
  reports: ReportEntry[]; // Array of detailed reports
  comments: Comment[];
  createdAt: number;
  mediaUrl?: string;
  mediaType?: 'image' | 'video';
}

export interface IdAnalysisResult {
  isValidLooking: boolean;
  extractedName?: string;
  extractedUsn?: string;
  confidenceScore: number; // 0-100
  reasoning: string;
}
