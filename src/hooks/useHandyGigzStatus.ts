import { useContext, useMemo } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Worker } from '../types';

export type HandyGigzStatus = 'required' | 'in_progress' | 'certified';

interface UseHandyGigzStatusReturn {
  status: HandyGigzStatus;
  progress: number;
  loading: boolean;
}

/**
 * Hook to get the current Handy Gigz status for the authenticated worker
 *
 * Status Logic:
 * - Required: Course not completed (shows as "Optional" since it's not mandatory)
 * - In Progress: Course completed but exam not passed
 * - Certified: Exam passed
 *
 * Progress:
 * - 0% if not started
 * - 55% if course done but exam not passed
 * - 100% if exam passed
 */
export function useHandyGigzStatus(): UseHandyGigzStatusReturn {
  const authContext = useContext(AuthContext);

  const result = useMemo(() => {
    // If still loading auth or user profile
    if (authContext?.loading) {
      return {
        status: 'required' as HandyGigzStatus,
        progress: 0,
        loading: true,
      };
    }

    // If not a worker or no profile
    if (authContext?.userRole !== 'worker' || !authContext.userProfile) {
      return {
        status: 'required' as HandyGigzStatus,
        progress: 0,
        loading: false,
      };
    }

    const worker = authContext.userProfile as Worker;
    const handyGigz = worker.handyGigz;

    // No handyGigz data = Required (shows as Optional)
    if (!handyGigz) {
      return {
        status: 'required' as HandyGigzStatus,
        progress: 0,
        loading: false,
      };
    }

    // Course not completed = Required
    if (!handyGigz.courseCompleted) {
      return {
        status: 'required' as HandyGigzStatus,
        progress: 0,
        loading: false,
      };
    }

    // Exam passed = Certified
    if (handyGigz.exam?.lastResult === 'passed') {
      return {
        status: 'certified' as HandyGigzStatus,
        progress: 100,
        loading: false,
      };
    }

    // Course completed but exam not passed = In Progress
    return {
      status: 'in_progress' as HandyGigzStatus,
      progress: 55,
      loading: false,
    };
  }, [authContext?.loading, authContext?.userRole, authContext?.userProfile]);

  return result;
}
