import { useCallback, useState } from 'react';
import { useFamilyStore } from '@/store/familyStore';
import { useAuthStore } from '@/store/authStore';
import { familyService } from '@/services/familyService';
import { Family, FamilyMember, FamilyRole, FamilyInvitation } from '@/types';

interface UseFamilyResult {
  families: Family[];
  currentFamily: Family | null;
  pendingInvitations: FamilyInvitation[];
  isLoading: boolean;
  error: string | null;

  // Family operations
  createFamily: (name: string) => Promise<Family | null>;
  updateFamily: (familyId: string, updates: Partial<Family>) => Promise<boolean>;
  deleteFamily: (familyId: string) => Promise<boolean>;
  selectFamily: (family: Family | null) => void;

  // Member operations
  inviteMember: (familyId: string, email: string, role: FamilyRole) => Promise<boolean>;
  removeMember: (familyId: string, memberId: string) => Promise<boolean>;
  updateMemberRole: (familyId: string, memberId: string, role: FamilyRole) => Promise<boolean>;
  leaveFamily: (familyId: string) => Promise<boolean>;

  // Invitation operations
  acceptInvitation: (token: string) => Promise<boolean>;
  declineInvitation: (token: string) => Promise<boolean>;

  // Permission checks
  canInviteMembers: (familyId: string) => boolean;
  canManageSettings: (familyId: string) => boolean;
  canDeleteFamily: (familyId: string) => boolean;
  isAdmin: (familyId: string) => boolean;

  // Helpers
  getCurrentUserMember: (familyId: string) => FamilyMember | undefined;
  refreshFamilies: () => Promise<void>;
  clearError: () => void;
}

export const useFamily = (): UseFamilyResult => {
  const {
    families,
    currentFamily,
    pendingInvitations,
    isLoading: storeLoading,
    setCurrentFamily,
    getMemberPermissions,
    isFamilyAdmin,
    setLoading,
    setError: storeSetError,
  } = useFamilyStore();

  const user = useAuthStore((state) => state.user);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const createFamily = useCallback(
    async (name: string): Promise<Family | null> => {
      setIsLoading(true);
      setError(null);

      try {
        // Try API first, fall back to local creation
        const response = await familyService.createFamily({ name });
        if (response.success && response.data) {
          return response.data;
        }

        // Fallback to local creation for offline mode
        const family = familyService.createFamilyLocally(name);
        return family;
      } catch (err) {
        // Use local creation if API fails
        try {
          const family = familyService.createFamilyLocally(name);
          return family;
        } catch (localErr) {
          setError('Failed to create family');
          return null;
        }
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const updateFamily = useCallback(
    async (familyId: string, updates: Partial<Family>): Promise<boolean> => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await familyService.updateFamily(familyId, updates);
        if (!response.success) {
          setError(response.error?.message || 'Failed to update family');
          return false;
        }
        return true;
      } catch (err) {
        setError('An unexpected error occurred');
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const deleteFamily = useCallback(
    async (familyId: string): Promise<boolean> => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await familyService.deleteFamily(familyId);
        if (!response.success) {
          setError(response.error?.message || 'Failed to delete family');
          return false;
        }
        return true;
      } catch (err) {
        setError('An unexpected error occurred');
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const selectFamily = useCallback(
    (family: Family | null) => {
      setCurrentFamily(family);
    },
    [setCurrentFamily]
  );

  const inviteMember = useCallback(
    async (familyId: string, email: string, role: FamilyRole): Promise<boolean> => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await familyService.inviteMember(familyId, { email, role });
        if (!response.success) {
          // Fallback to local invitation for offline mode
          familyService.createInvitationLocally(familyId, email, role);
        }
        return true;
      } catch (err) {
        // Use local invitation if API fails
        try {
          familyService.createInvitationLocally(familyId, email, role);
          return true;
        } catch (localErr) {
          setError('Failed to send invitation');
          return false;
        }
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const removeMember = useCallback(
    async (familyId: string, memberId: string): Promise<boolean> => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await familyService.removeMember(familyId, memberId);
        if (!response.success) {
          setError(response.error?.message || 'Failed to remove member');
          return false;
        }
        return true;
      } catch (err) {
        setError('An unexpected error occurred');
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const updateMemberRole = useCallback(
    async (familyId: string, memberId: string, role: FamilyRole): Promise<boolean> => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await familyService.updateMemberRole(familyId, memberId, role);
        if (!response.success) {
          setError(response.error?.message || 'Failed to update role');
          return false;
        }
        return true;
      } catch (err) {
        setError('An unexpected error occurred');
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const leaveFamily = useCallback(
    async (familyId: string): Promise<boolean> => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await familyService.leaveFamily(familyId);
        if (!response.success) {
          setError(response.error?.message || 'Failed to leave family');
          return false;
        }
        return true;
      } catch (err) {
        setError('An unexpected error occurred');
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const acceptInvitation = useCallback(async (token: string): Promise<boolean> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await familyService.acceptInvitation(token);
      if (!response.success) {
        setError(response.error?.message || 'Failed to accept invitation');
        return false;
      }
      return true;
    } catch (err) {
      setError('An unexpected error occurred');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const declineInvitation = useCallback(async (token: string): Promise<boolean> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await familyService.declineInvitation(token);
      if (!response.success) {
        setError(response.error?.message || 'Failed to decline invitation');
        return false;
      }
      return true;
    } catch (err) {
      setError('An unexpected error occurred');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const canInviteMembers = useCallback(
    (familyId: string): boolean => {
      if (!user) return false;
      const permissions = getMemberPermissions(familyId, user.id);
      return permissions?.canInviteMembers ?? false;
    },
    [user, getMemberPermissions]
  );

  const canManageSettings = useCallback(
    (familyId: string): boolean => {
      if (!user) return false;
      const permissions = getMemberPermissions(familyId, user.id);
      return permissions?.canManageSettings ?? false;
    },
    [user, getMemberPermissions]
  );

  const canDeleteFamily = useCallback(
    (familyId: string): boolean => {
      if (!user) return false;
      return isFamilyAdmin(familyId, user.id);
    },
    [user, isFamilyAdmin]
  );

  const isAdmin = useCallback(
    (familyId: string): boolean => {
      if (!user) return false;
      return isFamilyAdmin(familyId, user.id);
    },
    [user, isFamilyAdmin]
  );

  const getCurrentUserMember = useCallback(
    (familyId: string): FamilyMember | undefined => {
      if (!user) return undefined;
      const family = families.find((f) => f.id === familyId);
      return family?.members.find((m) => m.userId === user.id);
    },
    [user, families]
  );

  const refreshFamilies = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    try {
      await familyService.getFamilies();
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    families,
    currentFamily,
    pendingInvitations,
    isLoading: isLoading || storeLoading,
    error,
    createFamily,
    updateFamily,
    deleteFamily,
    selectFamily,
    inviteMember,
    removeMember,
    updateMemberRole,
    leaveFamily,
    acceptInvitation,
    declineInvitation,
    canInviteMembers,
    canManageSettings,
    canDeleteFamily,
    isAdmin,
    getCurrentUserMember,
    refreshFamilies,
    clearError,
  };
};

export default useFamily;
