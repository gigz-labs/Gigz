import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth } from '../config/firebase';
import type firebase from 'firebase/compat/app';

// Type for Firebase user from compat API
type FirebaseUser = firebase.User;
import { createWorker, createCustomer, getWorker, getCustomer, subscribeToWorker, subscribeToCustomer } from '../services/database';
import { Worker, Customer } from '../types';

interface AuthContextType {
  user: FirebaseUser | null;
  userProfile: Worker | Customer | null;
  userRole: 'worker' | 'customer' | null;
  loading: boolean;
  signUp: (
    email: string,
    password: string,
    name: string,
    phoneNumber: string,
    role: 'worker' | 'customer',
    workType?: string[]
  ) => Promise<void>;
  signIn: (email: string, password: string, role: 'worker' | 'customer') => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Export AuthContext for use in hooks and screens
export { AuthContext };

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<Worker | Customer | null>(null);
  const [userRole, setUserRole] = useState<'worker' | 'customer' | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let profileUnsubscribe: (() => void) | null = null;

    const authUnsubscribe = auth.onAuthStateChanged(async (firebaseUser) => {
      console.log('[AuthContext] Auth state changed, user:', firebaseUser?.uid);
      setUser(firebaseUser);

      // Clean up previous profile subscription
      if (profileUnsubscribe) {
        profileUnsubscribe();
        profileUnsubscribe = null;
      }

      if (firebaseUser) {
        // Try to load user profile from both collections
        console.log('[AuthContext] Fetching worker profile for:', firebaseUser.uid);
        const worker = await getWorker(firebaseUser.uid);
        console.log('[AuthContext] Worker profile:', worker ? 'FOUND' : 'NOT FOUND');

        if (worker) {
          setUserRole('worker');
          // Subscribe to worker updates
          console.log('[AuthContext] Subscribing to worker profile updates');
          profileUnsubscribe = subscribeToWorker(firebaseUser.uid, (updatedWorker) => {
            console.log('[AuthContext] Worker profile updated');
            setUserProfile(updatedWorker);
          });
        } else {
          console.log('[AuthContext] Fetching customer profile for:', firebaseUser.uid);
          let customer = await getCustomer(firebaseUser.uid);
          console.log('[AuthContext] Customer profile:', customer ? 'FOUND' : 'NOT FOUND');

          if (!customer) {
            console.log('[AuthContext] Customer profile not found. Creating one...');
            // Auto-create customer profile if missing
            try {
              const newCustomerData = {
                id: firebaseUser.uid,
                email: firebaseUser.email || '',
                name: firebaseUser.displayName || 'Customer',
                phoneNumber: firebaseUser.phoneNumber || '',
              };
              await createCustomer(newCustomerData);
              console.log('[AuthContext] Customer profile created successfully');
              customer = newCustomerData;
            } catch (error) {
              console.error('[AuthContext] Error creating customer profile:', error);
            }
          }

          if (customer) {
            setUserRole('customer');
            // Subscribe to customer updates
            console.log('[AuthContext] Subscribing to customer profile updates');
            profileUnsubscribe = subscribeToCustomer(firebaseUser.uid, (updatedCustomer) => {
              console.log('[AuthContext] Customer profile updated:', updatedCustomer);
              setUserProfile(updatedCustomer);
            });
          } else {
            console.log('[AuthContext] ERROR: No profile found for user:', firebaseUser.uid);
          }
        }
      } else {
        setUserProfile(null);
        setUserRole(null);
      }
      setLoading(false);
    });

    return () => {
      authUnsubscribe();
      if (profileUnsubscribe) {
        profileUnsubscribe();
      }
    };
  }, []);

  const signUp = async (
    email: string,
    password: string,
    name: string,
    phoneNumber: string,
    role: 'worker' | 'customer',
    workType?: string[]
  ) => {
    console.log('[AuthContext] Starting sign up for role:', role);
    const userCredential = await auth.createUserWithEmailAndPassword(email, password);
    if (!userCredential.user) {
      throw new Error('Failed to create user');
    }
    const uid = userCredential.user.uid;
    console.log('[AuthContext] Firebase user created with UID:', uid);

    if (role === 'worker') {
      console.log('[AuthContext] Creating worker profile in Firestore...');
      await createWorker({
        id: uid,
        email,
        name,
        phoneNumber,
        workType: (workType as any) || ['General Labour'],
        location: { latitude: 0, longitude: 0 }, // Will be updated when worker sets location
        available: false,
        dailyEarnings: 0,
        lastEarningsReset: Date.now(),
        totalEarnings: 0,
        rating: 0,
        totalRatings: 0,
        // New onboarding fields
        onboardingComplete: false,
        onboardingStep: 'basic_info',
        tier: 0,
        badges: [],
        serviceCategories: {
          standardLabour: [],
          skilledLabour: [],
          hospitality: [],
          quickGigz: [],
        },
        tools: {
          hasBasicKit: false,
          hasHandyKit: false,
          verificationStatus: 'none',
        },
        certifications: {
          smartServe: { status: 'none' },
          forklift: { status: 'none' },
          barReady: { examPassed: false, attempts: 0 },
        },
      });
      console.log('[AuthContext] Worker profile created successfully');
    } else {
      await createCustomer({
        id: uid,
        email,
        name,
        phoneNumber,
      });
    }
  };

  const signIn = async (email: string, password: string, role: 'worker' | 'customer') => {
    await auth.signInWithEmailAndPassword(email, password);
  };

  const signOut = async () => {
    await auth.signOut();
  };

  return (
    <AuthContext.Provider value={{ user, userProfile, userRole, loading, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
