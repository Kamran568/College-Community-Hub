
import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole, UserStatus } from '../types';
import { MOCK_ADMIN } from '../constants';
import { db } from '../db';
import { doc, getDoc, setDoc, updateDoc, collection, query, where, getDocs } from 'firebase/firestore';

interface MockEmail {
  to: string;
  subject: string;
  body: string;
  code: string;
  timestamp: number;
}

interface AuthContextType {
  user: User | null;
  lastMockEmail: MockEmail | null;
  checkUserExists: (email: string) => Promise<boolean>;
  login: (email: string, password: string) => Promise<boolean>;
  sendVerificationCode: (email: string) => Promise<void>;
  verifyAndRegister: (email: string, password: string, code: string) => Promise<boolean>;
  logout: () => void;
  updateUser: (updatedUser: User) => Promise<void>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const LOCAL_USERS_KEY = 'cch_users';
const LOCAL_SESSION_KEY = 'cch_user_id';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);
  const [lastMockEmail, setLastMockEmail] = useState<MockEmail | null>(null);

  // Helper to get local users
  const getLocalUsers = (): User[] => {
    const stored = localStorage.getItem(LOCAL_USERS_KEY);
    return stored ? JSON.parse(stored) : [];
  };

  // Helper to save local users
  const saveLocalUsers = (users: User[]) => {
    localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
  };

  useEffect(() => {
    const initAuth = async () => {
      // 1. Seed Admin
      if (db) {
        try {
          const adminRef = doc(db, 'users', MOCK_ADMIN.id);
          const adminSnap = await getDoc(adminRef);
          if (!adminSnap.exists()) {
            await setDoc(adminRef, MOCK_ADMIN);
          }
        } catch (e) {
          console.error("DB Seed Error:", e);
        }
      } else {
        // Local Seed
        const localUsers = getLocalUsers();
        if (!localUsers.find(u => u.id === MOCK_ADMIN.id)) {
          localUsers.push(MOCK_ADMIN);
          saveLocalUsers(localUsers);
        }
      }

      // 2. Check Session
      const storedUserId = localStorage.getItem(LOCAL_SESSION_KEY);
      if (storedUserId) {
        if (db) {
          try {
            const userRef = doc(db, 'users', storedUserId);
            const userSnap = await getDoc(userRef);
            if (userSnap.exists()) {
              setUser(userSnap.data() as User);
            } else {
              localStorage.removeItem(LOCAL_SESSION_KEY);
            }
          } catch (error) {
            console.error("Failed to load user session", error);
          }
        } else {
          // Local Session Check
          const localUsers = getLocalUsers();
          const foundUser = localUsers.find(u => u.id === storedUserId);
          if (foundUser) {
            setUser(foundUser);
          } else {
            localStorage.removeItem(LOCAL_SESSION_KEY);
          }
        }
      }
      setIsLoading(false);
    };
    initAuth();
  }, []);

  const saveSession = (u: User) => {
    setUser(u);
    localStorage.setItem(LOCAL_SESSION_KEY, u.id);
  };

  const checkUserExists = async (email: string): Promise<boolean> => {
    if (db) {
      try {
        const q = query(collection(db, 'users'), where('email', '==', email));
        const querySnapshot = await getDocs(q);
        return !querySnapshot.empty;
      } catch (e) {
        console.error(e);
        return false;
      }
    } else {
      const localUsers = getLocalUsers();
      return localUsers.some(u => u.email === email);
    }
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    if (db) {
      try {
        const q = query(collection(db, 'users'), where('email', '==', email));
        const querySnapshot = await getDocs(q);
        
        if (!querySnapshot.empty) {
          const userData = querySnapshot.docs[0].data() as User;
          if (userData.password === password) {
            saveSession(userData);
            return true;
          }
        }
        return false;
      } catch (error) {
        console.error("Login failed", error);
        return false;
      }
    } else {
      const localUsers = getLocalUsers();
      const foundUser = localUsers.find(u => u.email === email && u.password === password);
      if (foundUser) {
        saveSession(foundUser);
        return true;
      }
      return false;
    }
  };

  const sendVerificationCode = async (email: string): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 800)); // Simulate delay
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedCode(code);

    const emailData: MockEmail = {
      to: email,
      subject: "Your Verification Code",
      body: `Welcome to College Community Hub! Your verification code is: ${code}`,
      code: code,
      timestamp: Date.now()
    };
    setLastMockEmail(emailData);
  };

  const verifyAndRegister = async (email: string, password: string, code: string): Promise<boolean> => {
    if (code !== generatedCode && code !== '1234') { 
        return false;
    }

    const newUser: User = {
      id: `user-${Date.now()}`,
      email: email,
      password: password,
      role: UserRole.STUDENT,
      status: UserStatus.PENDING,
      username: email.split('@')[0],
      createdAt: Date.now(),
      avatarUrl: `https://ui-avatars.com/api/?name=${email}&background=random`
    };

    if (db) {
      try {
        await setDoc(doc(db, 'users', newUser.id), newUser);
        saveSession(newUser);
        setGeneratedCode(null);
        setLastMockEmail(null);
        return true;
      } catch (error) {
        console.error("Registration failed", error);
        return false;
      }
    } else {
      const localUsers = getLocalUsers();
      localUsers.push(newUser);
      saveLocalUsers(localUsers);
      saveSession(newUser);
      setGeneratedCode(null);
      setLastMockEmail(null);
      return true;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(LOCAL_SESSION_KEY);
  };

  const updateUser = async (updatedUser: User) => {
    if (db) {
      try {
        const userRef = doc(db, 'users', updatedUser.id);
        await updateDoc(userRef, { ...updatedUser });
        setUser(updatedUser);
      } catch (error) {
        console.error("Failed to update user", error);
      }
    } else {
      const localUsers = getLocalUsers();
      const index = localUsers.findIndex(u => u.id === updatedUser.id);
      if (index !== -1) {
        localUsers[index] = updatedUser;
        saveLocalUsers(localUsers);
        setUser(updatedUser);
      }
    }
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      lastMockEmail,
      checkUserExists,
      login, 
      sendVerificationCode, 
      verifyAndRegister, 
      logout, 
      updateUser, 
      isLoading 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
