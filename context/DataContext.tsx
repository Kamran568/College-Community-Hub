
import React, { createContext, useContext, useState, useEffect } from 'react';
import { Post, Comment, User, ReportReason, UserStatus } from '../types';
import { db } from '../db';
import { 
  collection, 
  deleteDoc, 
  doc, 
  updateDoc, 
  onSnapshot, 
  query, 
  orderBy, 
  where,
  getDoc,
  setDoc
} from 'firebase/firestore';
import { INITIAL_POSTS } from '../constants';

interface DataContextType {
  posts: Post[];
  addPost: (post: Post) => Promise<void>;
  deletePost: (postId: string) => Promise<void>;
  toggleLike: (postId: string, userId: string, isLike: boolean) => Promise<void>;
  addComment: (postId: string, comment: Comment) => Promise<void>;
  deleteComment: (postId: string, commentId: string) => Promise<void>;
  reportPost: (postId: string, userId: string, reason: ReportReason) => Promise<void>;
  reportComment: (postId: string, commentId: string, userId: string, reason: ReportReason) => Promise<void>;
  dismissReports: (postId: string) => Promise<void>;
  dismissCommentReports: (postId: string, commentId: string) => Promise<void>;
  getPendingUsers: () => User[];
  updateUserStatusInDb: (userId: string, status: UserStatus) => Promise<void>;
  getPostById: (postId: string) => Post | undefined;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

const LOCAL_POSTS_KEY = 'cch_posts';
const LOCAL_USERS_KEY = 'cch_users'; // Must match AuthContext

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [pendingUsers, setPendingUsers] = useState<User[]>([]);

  // Helpers for LocalStorage
  const getLocalPosts = (): Post[] => {
    const stored = localStorage.getItem(LOCAL_POSTS_KEY);
    return stored ? JSON.parse(stored) : INITIAL_POSTS;
  };
  const saveLocalPosts = (p: Post[]) => {
    localStorage.setItem(LOCAL_POSTS_KEY, JSON.stringify(p));
    setPosts(p);
  };
  const getLocalUsers = (): User[] => {
    const stored = localStorage.getItem(LOCAL_USERS_KEY);
    return stored ? JSON.parse(stored) : [];
  };
  const saveLocalUsers = (u: User[]) => {
    localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(u));
    setPendingUsers(u.filter(user => user.status === UserStatus.IN_REVIEW));
  };

  // Real-time listener for Posts
  useEffect(() => {
    if (db) {
      const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const fetchedPosts = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Post));
        setPosts(fetchedPosts);
      });
      return () => unsubscribe();
    } else {
      // Local Fallback Initial Load
      setPosts(getLocalPosts());

      // Cross-Tab Sync Listener
      const handleStorageChange = (e: StorageEvent) => {
        if (e.key === LOCAL_POSTS_KEY) {
          console.log("Syncing posts from another tab...");
          setPosts(getLocalPosts());
        }
      };
      window.addEventListener('storage', handleStorageChange);
      return () => window.removeEventListener('storage', handleStorageChange);
    }
  }, []);

  // Real-time listener for Pending Users (for Admin)
  useEffect(() => {
    if (db) {
      const q = query(collection(db, 'users'), where('status', '==', 'IN_REVIEW'));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const fetchedUsers = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as User));
        setPendingUsers(fetchedUsers);
      });
      return () => unsubscribe();
    } else {
      // Local Fallback Initial Load
      const users = getLocalUsers();
      setPendingUsers(users.filter(u => u.status === UserStatus.IN_REVIEW));

      // Cross-Tab Sync Listener
      const handleStorageChange = (e: StorageEvent) => {
        if (e.key === LOCAL_USERS_KEY) {
          console.log("Syncing users from another tab...");
          const currentUsers = getLocalUsers();
          setPendingUsers(currentUsers.filter(u => u.status === UserStatus.IN_REVIEW));
        }
      };
      window.addEventListener('storage', handleStorageChange);
      return () => window.removeEventListener('storage', handleStorageChange);
    }
  }, []);

  const addPost = async (post: Post) => {
    if (db) {
      await setDoc(doc(db, 'posts', post.id), post);
    } else {
      const current = getLocalPosts();
      saveLocalPosts([post, ...current]);
    }
  };

  const deletePost = async (postId: string) => {
    if (db) {
      await deleteDoc(doc(db, 'posts', postId));
    } else {
      const current = getLocalPosts();
      saveLocalPosts(current.filter(p => p.id !== postId));
    }
  };

  const getPostById = (postId: string) => {
    return posts.find(p => p.id === postId);
  };

  const toggleLike = async (postId: string, userId: string, isLike: boolean) => {
    if (db) {
      const postRef = doc(db, 'posts', postId);
      const postSnap = await getDoc(postRef);
      if (!postSnap.exists()) return;
      
      const post = postSnap.data() as Post;
      const likes = new Set(post.likes);
      const dislikes = new Set(post.dislikes);

      if (isLike) {
        if (likes.has(userId)) likes.delete(userId);
        else { likes.add(userId); dislikes.delete(userId); }
      } else {
        if (dislikes.has(userId)) dislikes.delete(userId);
        else { dislikes.add(userId); likes.delete(userId); }
      }

      await updateDoc(postRef, {
        likes: Array.from(likes),
        dislikes: Array.from(dislikes)
      });
    } else {
      const current = getLocalPosts();
      const updated = current.map(post => {
        if (post.id === postId) {
          const likes = new Set(post.likes);
          const dislikes = new Set(post.dislikes);
          if (isLike) {
            if (likes.has(userId)) likes.delete(userId);
            else { likes.add(userId); dislikes.delete(userId); }
          } else {
            if (dislikes.has(userId)) dislikes.delete(userId);
            else { dislikes.add(userId); likes.delete(userId); }
          }
          return { ...post, likes: Array.from(likes), dislikes: Array.from(dislikes) };
        }
        return post;
      });
      saveLocalPosts(updated);
    }
  };

  const addComment = async (postId: string, comment: Comment) => {
    if (db) {
      const postRef = doc(db, 'posts', postId);
      const postSnap = await getDoc(postRef);
      if (postSnap.exists()) {
        const post = postSnap.data() as Post;
        await updateDoc(postRef, {
          comments: [...post.comments, comment]
        });
      }
    } else {
      const current = getLocalPosts();
      const updated = current.map(post => {
        if (post.id === postId) {
          return { ...post, comments: [...post.comments, comment] };
        }
        return post;
      });
      saveLocalPosts(updated);
    }
  };

  const deleteComment = async (postId: string, commentId: string) => {
    if (db) {
      const postRef = doc(db, 'posts', postId);
      const postSnap = await getDoc(postRef);
      if (postSnap.exists()) {
        const post = postSnap.data() as Post;
        await updateDoc(postRef, {
          comments: post.comments.filter(c => c.id !== commentId)
        });
      }
    } else {
      const current = getLocalPosts();
      const updated = current.map(post => {
        if (post.id === postId) {
          return { ...post, comments: post.comments.filter(c => c.id !== commentId) };
        }
        return post;
      });
      saveLocalPosts(updated);
    }
  };

  const reportPost = async (postId: string, userId: string, reason: ReportReason) => {
    if (db) {
      const postRef = doc(db, 'posts', postId);
      const postSnap = await getDoc(postRef);
      if (!postSnap.exists()) return;
      const post = postSnap.data() as Post;
      if (post.reports.some(r => r.userId === userId)) return;
      await updateDoc(postRef, {
        reports: [...post.reports, { userId, reason, timestamp: Date.now() }]
      });
    } else {
      const current = getLocalPosts();
      const updated = current.map(post => {
        if (post.id === postId) {
          if (post.reports.some(r => r.userId === userId)) return post;
          return { ...post, reports: [...post.reports, { userId, reason, timestamp: Date.now() }] };
        }
        return post;
      });
      saveLocalPosts(updated);
    }
  };

  const reportComment = async (postId: string, commentId: string, userId: string, reason: ReportReason) => {
    if (db) {
      const postRef = doc(db, 'posts', postId);
      const postSnap = await getDoc(postRef);
      if (!postSnap.exists()) return;
      const post = postSnap.data() as Post;

      const updatedComments = post.comments.map(comment => {
        if (comment.id === commentId) {
          const currentReports = comment.reports || [];
          if (currentReports.some(r => r.userId === userId)) return comment;
          return {
             ...comment,
             reports: [...currentReports, { userId, reason, timestamp: Date.now() }]
          };
        }
        return comment;
      });
      
      await updateDoc(postRef, { comments: updatedComments });
    } else {
      const current = getLocalPosts();
      const updated = current.map(post => {
        if (post.id === postId) {
          const updatedComments = post.comments.map(comment => {
            if (comment.id === commentId) {
              const currentReports = comment.reports || [];
               if (currentReports.some(r => r.userId === userId)) return comment;
               return {
                 ...comment,
                 reports: [...currentReports, { userId, reason, timestamp: Date.now() }]
               };
            }
            return comment;
          });
          return { ...post, comments: updatedComments };
        }
        return post;
      });
      saveLocalPosts(updated);
    }
  };

  const dismissReports = async (postId: string) => {
    if (db) {
      const postRef = doc(db, 'posts', postId);
      await updateDoc(postRef, { reports: [] });
    } else {
      const current = getLocalPosts();
      const updated = current.map(post => {
        if (post.id === postId) {
          return { ...post, reports: [] };
        }
        return post;
      });
      saveLocalPosts(updated);
    }
  };

  const dismissCommentReports = async (postId: string, commentId: string) => {
    if (db) {
      const postRef = doc(db, 'posts', postId);
      const postSnap = await getDoc(postRef);
      if (!postSnap.exists()) return;
      const post = postSnap.data() as Post;
      
      const updatedComments = post.comments.map(c => {
        if (c.id === commentId) {
          return { ...c, reports: [] };
        }
        return c;
      });
      
      await updateDoc(postRef, { comments: updatedComments });
    } else {
      const current = getLocalPosts();
      const updated = current.map(post => {
        if (post.id === postId) {
           const updatedComments = post.comments.map(c => {
            if (c.id === commentId) {
              return { ...c, reports: [] };
            }
            return c;
          });
          return { ...post, comments: updatedComments };
        }
        return post;
      });
      saveLocalPosts(updated);
    }
  };

  const getPendingUsers = () => pendingUsers;

  const updateUserStatusInDb = async (userId: string, status: UserStatus) => {
    if (db) {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, { status });
    } else {
      const currentUsers = getLocalUsers();
      const updated = currentUsers.map(u => {
        if (u.id === userId) return { ...u, status };
        return u;
      });
      saveLocalUsers(updated);
      setPendingUsers(updated.filter(u => u.status === UserStatus.IN_REVIEW));
    }
  };

  return (
    <DataContext.Provider value={{ 
      posts, 
      addPost, 
      deletePost, 
      toggleLike, 
      addComment, 
      deleteComment, 
      reportPost,
      reportComment,
      dismissReports,
      dismissCommentReports,
      getPendingUsers,
      updateUserStatusInDb,
      getPostById
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) throw new Error('useData must be used within DataProvider');
  return context;
};
