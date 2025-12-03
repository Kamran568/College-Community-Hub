
import { User, UserRole, UserStatus, Post, PostCategory } from './types';

export const APP_NAME = "College Community Hub";

export const MOCK_ADMIN: User = {
  id: 'admin-1',
  email: 'kamran56307@gmail.com',
  password: 'kamran1', // Added for DB seeding auth check
  role: UserRole.ADMIN,
  status: UserStatus.VERIFIED,
  username: 'System Admin',
  usn: 'ADMIN001',
  createdAt: Date.now(),
  avatarUrl: 'https://picsum.photos/id/1/200/200',
  bio: 'Official Administrator account for College Community Hub.',
  major: 'Administration',
  year: 'Staff'
};

export const INITIAL_POSTS: Post[] = [
  {
    id: 'post-1',
    authorId: 'user-2',
    authorName: 'Sarah Jenkins',
    authorAvatar: 'https://picsum.photos/id/64/200/200',
    category: PostCategory.QUESTION,
    title: 'Best resources for Data Structures?',
    content: 'I am struggling with Graphs. Does anyone have good video tutorials or notes to share?',
    likes: ['user-3', 'user-4'],
    dislikes: [],
    reports: [],
    comments: [],
    createdAt: Date.now() - 10000000
  },
  {
    id: 'post-2',
    authorId: 'user-3',
    authorName: 'Mike Ross',
    authorAvatar: 'https://picsum.photos/id/91/200/200',
    category: PostCategory.MARKETPLACE,
    title: 'Selling Engineering Physics Textbook',
    content: 'Used for one semester. Good condition. $20.',
    price: 20,
    likes: [],
    dislikes: [],
    reports: [],
    comments: [],
    createdAt: Date.now() - 5000000,
    mediaUrl: 'https://picsum.photos/id/24/400/300',
    mediaType: 'image'
  },
  {
    id: 'post-3',
    authorId: 'admin-1',
    authorName: 'System Admin',
    authorAvatar: 'https://picsum.photos/id/1/200/200',
    category: PostCategory.EVENT,
    title: 'Annual Hackathon 2024',
    content: 'Register now for the 24-hour hackathon happening at the main auditorium.',
    eventDate: '2024-11-15',
    likes: ['user-2', 'user-3', 'user-4'],
    dislikes: [],
    reports: [],
    comments: [],
    createdAt: Date.now() - 1000000
  },
  {
    id: 'post-4',
    authorId: 'user-4',
    authorName: 'Alex Chen',
    authorAvatar: 'https://picsum.photos/id/12/200/200',
    category: PostCategory.LOST_FOUND,
    title: 'Found: Blue Water Bottle',
    content: 'Found a blue hydroflask in Room 302. Left it at the front desk.',
    likes: [],
    dislikes: [],
    reports: [],
    comments: [],
    createdAt: Date.now() - 500000
  },
  {
    id: 'post-5',
    authorId: 'user-2',
    authorName: 'Sarah Jenkins',
    authorAvatar: 'https://picsum.photos/id/64/200/200',
    category: PostCategory.INTERNSHIP,
    title: 'Summer Internships at TechCorp',
    content: 'TechCorp is hiring juniors for summer web dev roles. Check their career page!',
    likes: ['user-3'],
    dislikes: [],
    reports: [],
    comments: [],
    createdAt: Date.now() - 200000
  }
];