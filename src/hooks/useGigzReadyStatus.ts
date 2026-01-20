import { useContext, useMemo } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Worker } from '../types';

export type GigzReadyStatus = 'required' | 'in_progress' | 'certified';

interface UseGigzReadyStatusReturn {
  status: GigzReadyStatus;
  progress: number;
  loading: boolean;
}

/**
 * Hook to get the current Gigz Ready status for the authenticated worker
 *
 * Status Logic:
 * - Required: Course not completed
 * - In Progress: Course completed but exam not passed
 * - Certified: Exam passed
 *
 * Progress:
 * - 0% if not started
 * - 55% if course done but exam not passed
 * - 100% if exam passed
 */
export function useGigzReadyStatus(): UseGigzReadyStatusReturn {
  const authContext = useContext(AuthContext);

  const result = useMemo(() => {
    // If still loading auth or user profile
    if (authContext?.loading) {
      return {
        status: 'required' as GigzReadyStatus,
        progress: 0,
        loading: true,
      };
    }

    // If not a worker or no profile
    if (authContext?.userRole !== 'worker' || !authContext.userProfile) {
      return {
        status: 'required' as GigzReadyStatus,
        progress: 0,
        loading: false,
      };
    }

    const worker = authContext.userProfile as Worker;
    const gigzReady = worker.gigzReady;

    // No gigzReady data = Required
    if (!gigzReady) {
      return {
        status: 'required' as GigzReadyStatus,
        progress: 0,
        loading: false,
      };
    }

    // Course not completed = Required
    if (!gigzReady.courseCompleted) {
      return {
        status: 'required' as GigzReadyStatus,
        progress: 0,
        loading: false,
      };
    }

    // Exam passed = Certified
    if (gigzReady.exam?.lastResult === 'passed') {
      return {
        status: 'certified' as GigzReadyStatus,
        progress: 100,
        loading: false,
      };
    }

    // Course completed but exam not passed = In Progress
    return {
      status: 'in_progress' as GigzReadyStatus,
      progress: 55,
      loading: false,
    };
  }, [authContext?.loading, authContext?.userRole, authContext?.userProfile]);

  return result;
}
