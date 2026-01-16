import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Family,
  FamilyMember,
  FamilyInvitation,
  FamilyRole,
  FamilyPermissions,
  FamilySettings,
} from '@/types';
import { ROLE_PERMISSIONS } from '@/constants';

interface FamilyState {
  families: Family[];
  currentFamily: Family | null;
  pendingInvitations: FamilyInvitation[];
  isLoading: boolean;
  error: string | null;
}

interface FamilyActions {
  // Family CRUD
  setFamilies: (families: Family[]) => void;
  addFamily: (family: Family) => void;
  updateFamily: (id: string, updates: Partial<Family>) => void;
  deleteFamily: (id: string) => void;
  setCurrentFamily: (family: Family | null) => void;

  // Member management
  addMember: (familyId: string, member: FamilyMember) => void;
  updateMemberRole: (familyId: string, memberId: string, role: FamilyRole) => void;
  removeMember: (familyId: string, memberId: string) => void;

  // Invitation management
  setPendingInvitations: (invitations: FamilyInvitation[]) => void;
  addInvitation: (familyId: string, invitation: FamilyInvitation) => void;
  updateInvitation: (familyId: string, invitationId: string, updates: Partial<FamilyInvitation>) => void;
  removeInvitation: (familyId: string, invitationId: string) => void;

  // Settings
  updateFamilySettings: (familyId: string, settings: Partial<FamilySettings>) => void;

  // Helpers
  getMemberPermissions: (familyId: string, userId: string) => FamilyPermissions | null;
  isFamilyAdmin: (familyId: string, userId: string) => boolean;

  // State
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  clearFamilyData: () => void;
}

type FamilyStore = FamilyState & FamilyActions;

const defaultFamilySettings: FamilySettings = {
  allowMemberItemVisibility: true,
  requireApprovalForItems: false,
  defaultNewMemberRole: 'member',
  notificationPreferences: {
    emailNotifications: true,
    pushNotifications: true,
    itemAddedNotification: true,
    invitationNotification: true,
    weeklyDigest: false,
  },
};

const initialState: FamilyState = {
  families: [],
  currentFamily: null,
  pendingInvitations: [],
  isLoading: false,
  error: null,
};

export const useFamilyStore = create<FamilyStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      setFamilies: (families) => set({ families }),

      addFamily: (family) =>
        set((state) => ({
          families: [...state.families, family],
        })),

      updateFamily: (id, updates) =>
        set((state) => ({
          families: state.families.map((f) =>
            f.id === id ? { ...f, ...updates, updatedAt: new Date().toISOString() } : f
          ),
          currentFamily:
            state.currentFamily?.id === id
              ? { ...state.currentFamily, ...updates, updatedAt: new Date().toISOString() }
              : state.currentFamily,
        })),

      deleteFamily: (id) =>
        set((state) => ({
          families: state.families.filter((f) => f.id !== id),
          currentFamily: state.currentFamily?.id === id ? null : state.currentFamily,
        })),

      setCurrentFamily: (family) => set({ currentFamily: family }),

      addMember: (familyId, member) =>
        set((state) => ({
          families: state.families.map((f) =>
            f.id === familyId
              ? { ...f, members: [...f.members, member] }
              : f
          ),
          currentFamily:
            state.currentFamily?.id === familyId
              ? { ...state.currentFamily, members: [...state.currentFamily.members, member] }
              : state.currentFamily,
        })),

      updateMemberRole: (familyId, memberId, role) =>
        set((state) => ({
          families: state.families.map((f) =>
            f.id === familyId
              ? {
                  ...f,
                  members: f.members.map((m) =>
                    m.id === memberId
                      ? { ...m, role, permissions: ROLE_PERMISSIONS[role] }
                      : m
                  ),
                }
              : f
          ),
          currentFamily:
            state.currentFamily?.id === familyId
              ? {
                  ...state.currentFamily,
                  members: state.currentFamily.members.map((m) =>
                    m.id === memberId
                      ? { ...m, role, permissions: ROLE_PERMISSIONS[role] }
                      : m
                  ),
                }
              : state.currentFamily,
        })),

      removeMember: (familyId, memberId) =>
        set((state) => ({
          families: state.families.map((f) =>
            f.id === familyId
              ? { ...f, members: f.members.filter((m) => m.id !== memberId) }
              : f
          ),
          currentFamily:
            state.currentFamily?.id === familyId
              ? {
                  ...state.currentFamily,
                  members: state.currentFamily.members.filter((m) => m.id !== memberId),
                }
              : state.currentFamily,
        })),

      setPendingInvitations: (invitations) => set({ pendingInvitations: invitations }),

      addInvitation: (familyId, invitation) =>
        set((state) => ({
          families: state.families.map((f) =>
            f.id === familyId
              ? { ...f, invitations: [...f.invitations, invitation] }
              : f
          ),
        })),

      updateInvitation: (familyId, invitationId, updates) =>
        set((state) => ({
          families: state.families.map((f) =>
            f.id === familyId
              ? {
                  ...f,
                  invitations: f.invitations.map((inv) =>
                    inv.id === invitationId ? { ...inv, ...updates } : inv
                  ),
                }
              : f
          ),
        })),

      removeInvitation: (familyId, invitationId) =>
        set((state) => ({
          families: state.families.map((f) =>
            f.id === familyId
              ? { ...f, invitations: f.invitations.filter((inv) => inv.id !== invitationId) }
              : f
          ),
        })),

      updateFamilySettings: (familyId, settings) =>
        set((state) => ({
          families: state.families.map((f) =>
            f.id === familyId
              ? { ...f, settings: { ...f.settings, ...settings } }
              : f
          ),
          currentFamily:
            state.currentFamily?.id === familyId
              ? { ...state.currentFamily, settings: { ...state.currentFamily.settings, ...settings } }
              : state.currentFamily,
        })),

      getMemberPermissions: (familyId, userId) => {
        const family = get().families.find((f) => f.id === familyId);
        const member = family?.members.find((m) => m.userId === userId);
        return member?.permissions || null;
      },

      isFamilyAdmin: (familyId, userId) => {
        const family = get().families.find((f) => f.id === familyId);
        const member = family?.members.find((m) => m.userId === userId);
        return member?.role === 'admin';
      },

      setLoading: (isLoading) => set({ isLoading }),
      setError: (error) => set({ error }),
      clearFamilyData: () => set(initialState),
    }),
    {
      name: 'family-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        families: state.families,
        currentFamily: state.currentFamily,
      }),
    }
  )
);

// Helper to create a new family with default settings
export const createNewFamily = (
  id: string,
  name: string,
  createdBy: string,
  adminUser: FamilyMember
): Family => ({
  id,
  name,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  createdBy,
  members: [adminUser],
  invitations: [],
  settings: defaultFamilySettings,
});

// Selectors
export const selectFamilies = (state: FamilyStore) => state.families;
export const selectCurrentFamily = (state: FamilyStore) => state.currentFamily;
export const selectPendingInvitations = (state: FamilyStore) => state.pendingInvitations;
export const selectIsLoading = (state: FamilyStore) => state.isLoading;
