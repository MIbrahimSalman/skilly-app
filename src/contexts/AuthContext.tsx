import { createContext, useContext, useState, ReactNode } from 'react';
import { AppUser } from '../types/models';
import { mockUser } from '../data/mock';

interface AuthContextValue {
  user: AppUser | null;
  isLoading: boolean;
  signIn: (email: string, password?: string) => Promise<void>;
  signUp: (data: any) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const signIn = async (email: string) => {
    setIsLoading(true);
    // Simulate network delay
    setTimeout(() => {
      setUser(mockUser);
      setIsLoading(false);
    }, 1000);
  };

  const signUp = async (data: any) => {
    setIsLoading(true);
    setTimeout(() => {
      setUser({ ...mockUser, email: data.email });
      setIsLoading(false);
    }, 1000);
  };

  const signOut = async () => {
    setIsLoading(true);
    setTimeout(() => {
      setUser(null);
      setIsLoading(false);
    }, 500);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
