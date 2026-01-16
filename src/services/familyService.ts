import { v4 as uuidv4 } from 'uuid';
import {
  Family,
  FamilyMember,
  FamilyInvitation,
  FamilyRole,
  User,
  ApiResponse,
} from '@/types';
import { apiGet, apiPost, apiPut, apiDelete } from './api';
import { useFamilyStore, createNewFamily } from '@/store/familyStore';
import { useAuthStore } from '@/store/authStore';
import { API_ENDPOINTS, ROLE_PERMISSIONS } from '@/constants';

interface CreateFamilyData {
  name: string;
}

interface InviteMemberData {
  email: string;
  role: FamilyRole;
}

export const familyService = {
  /**
   * Get all families for the current user
   */
  getFamilies: async (): Promise<ApiResponse<Family[]>> => {
    const response = await apiGet<Family[]>(API_ENDPOINTS.FAMILY.LIST);

    if (response.success && response.data) {
      useFamilyStore.getState().setFamilies(response.data);
    }

    return response;
  },

  /**
   * Create a new family
   */
  createFamily: async (data: CreateFamilyData): Promise<ApiResponse<Family>> => {
    const response = await apiPost<Family>(API_ENDPOINTS.FAMILY.CREATE, data);

    if (response.success && response.data) {
      useFamilyStore.getState().addFamily(response.data);
    }

    return response;
  },

  /**
   * Create a family locally (offline mode)
   */
  createFamilyLocally: (name: string): Family => {
    const user = useAuthStore.getState().user;
    if (!user) {
      throw new Error('User must be logged in to create a family');
    }

    const familyId = uuidv4();
    const memberId = uuidv4();

    const adminMember: FamilyMember = {
      id: memberId,
      userId: user.id,
      familyId,
      role: 'admin',
      joinedAt: new Date().toISOString(),
      user,
      permissions: ROLE_PERMISSIONS.admin,
    };

    const family = createNewFamily(familyId, name, user.id, adminMember);
    useFamilyStore.getState().addFamily(family);

    return family;
  },

  /**
   * Get a specific family by ID
   */
  getFamily: async (familyId: string): Promise<ApiResponse<Family>> => {
    const url = API_ENDPOINTS.FAMILY.GET.replace(':id', familyId);
    const response = await apiGet<Family>(url);

    if (response.success && response.data) {
      useFamilyStore.getState().setCurrentFamily(response.data);
    }

    return response;
  },

  /**
   * Update family details
   */
  updateFamily: async (
    familyId: string,
    updates: Partial<Family>
  ): Promise<ApiResponse<Family>> => {
    const url = API_ENDPOINTS.FAMILY.UPDATE.replace(':id', familyId);
    const response = await apiPut<Family>(url, updates);

    if (response.success && response.data) {
      useFamilyStore.getState().updateFamily(familyId, response.data);
    }

    return response;
  },

  /**
   * Delete a family
   */
  deleteFamily: async (familyId: string): Promise<ApiResponse<void>> => {
    const url = API_ENDPOINTS.FAMILY.DELETE.replace(':id', familyId);
    const response = await apiDelete<void>(url);

    if (response.success) {
      useFamilyStore.getState().deleteFamily(familyId);
    }

    return response;
  },

  /**
   * Invite a member to a family
   */
  inviteMember: async (
    familyId: string,
    data: InviteMemberData
  ): Promise<ApiResponse<FamilyInvitation>> => {
    const url = API_ENDPOINTS.FAMILY.INVITE.replace(':id', familyId);
    const response = await apiPost<FamilyInvitation>(url, data);

    if (response.success && response.data) {
      useFamilyStore.getState().addInvitation(familyId, response.data);
    }

    return response;
  },

  /**
   * Create invitation locally (offline mode)
   */
  createInvitationLocally: (
    familyId: string,
    email: string,
    role: FamilyRole
  ): FamilyInvitation => {
    const user = useAuthStore.getState().user;
    if (!user) {
      throw new Error('User must be logged in to create an invitation');
    }

    const invitation: FamilyInvitation = {
      id: uuidv4(),
      familyId,
      email,
      role,
      status: 'pending',
      invitedBy: user.id,
      invitedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days
      token: uuidv4(),
    };

    useFamilyStore.getState().addInvitation(familyId, invitation);
    return invitation;
  },

  /**
   * Accept a family invitation
   */
  acceptInvitation: async (token: string): Promise<ApiResponse<FamilyMember>> => {
    const url = API_ENDPOINTS.FAMILY.ACCEPT_INVITE.replace(':token', token);
    const response = await apiPost<FamilyMember>(url);

    if (response.success) {
      // Refresh families list to get updated data
      await familyService.getFamilies();
    }

    return response;
  },

  /**
   * Decline a family invitation
   */
  declineInvitation: async (token: string): Promise<ApiResponse<void>> => {
    const url = API_ENDPOINTS.FAMILY.DECLINE_INVITE.replace(':token', token);
    return apiPost(url);
  },

  /**
   * Remove a member from a family
   */
  removeMember: async (
    familyId: string,
    memberId: string
  ): Promise<ApiResponse<void>> => {
    const url = API_ENDPOINTS.FAMILY.REMOVE_MEMBER
      .replace(':id', familyId)
      .replace(':memberId', memberId);
    const response = await apiDelete<void>(url);

    if (response.success) {
      useFamilyStore.getState().removeMember(familyId, memberId);
    }

    return response;
  },

  /**
   * Update a member's role
   */
  updateMemberRole: async (
    familyId: string,
    memberId: string,
    role: FamilyRole
  ): Promise<ApiResponse<FamilyMember>> => {
    const url = API_ENDPOINTS.FAMILY.UPDATE_MEMBER_ROLE
      .replace(':id', familyId)
      .replace(':memberId', memberId);
    const response = await apiPut<FamilyMember>(url, { role });

    if (response.success) {
      useFamilyStore.getState().updateMemberRole(familyId, memberId, role);
    }

    return response;
  },

  /**
   * Get pending invitations for the current user
   */
  getPendingInvitations: async (): Promise<ApiResponse<FamilyInvitation[]>> => {
    const response = await apiGet<FamilyInvitation[]>('/family/invitations/pending');

    if (response.success && response.data) {
      useFamilyStore.getState().setPendingInvitations(response.data);
    }

    return response;
  },

  /**
   * Check if user can perform action in family
   */
  canUserPerformAction: (
    familyId: string,
    action: keyof typeof ROLE_PERMISSIONS.admin
  ): boolean => {
    const user = useAuthStore.getState().user;
    if (!user) return false;

    const permissions = useFamilyStore.getState().getMemberPermissions(familyId, user.id);
    return permissions ? permissions[action] : false;
  },

  /**
   * Leave a family (for non-admin members)
   */
  leaveFamily: async (familyId: string): Promise<ApiResponse<void>> => {
    const user = useAuthStore.getState().user;
    if (!user) {
      return {
        success: false,
        error: { code: 'NOT_AUTHENTICATED', message: 'User not authenticated' },
      };
    }

    const family = useFamilyStore.getState().families.find((f) => f.id === familyId);
    const member = family?.members.find((m) => m.userId === user.id);

    if (!member) {
      return {
        success: false,
        error: { code: 'NOT_MEMBER', message: 'User is not a member of this family' },
      };
    }

    return familyService.removeMember(familyId, member.id);
  },

  /**
   * Transfer family ownership (admin only)
   */
  transferOwnership: async (
    familyId: string,
    newAdminMemberId: string
  ): Promise<ApiResponse<void>> => {
    const user = useAuthStore.getState().user;
    if (!user) {
      return {
        success: false,
        error: { code: 'NOT_AUTHENTICATED', message: 'User not authenticated' },
      };
    }

    const isAdmin = useFamilyStore.getState().isFamilyAdmin(familyId, user.id);
    if (!isAdmin) {
      return {
        success: false,
        error: { code: 'NOT_ADMIN', message: 'Only admins can transfer ownership' },
      };
    }

    // Make new member admin
    const updateResponse = await familyService.updateMemberRole(
      familyId,
      newAdminMemberId,
      'admin'
    );

    if (!updateResponse.success) {
      return {
        success: false,
        error: updateResponse.error,
      };
    }

    // Demote current admin to member
    const family = useFamilyStore.getState().families.find((f) => f.id === familyId);
    const currentAdminMember = family?.members.find((m) => m.userId === user.id);

    if (currentAdminMember) {
      await familyService.updateMemberRole(familyId, currentAdminMember.id, 'member');
    }

    return { success: true };
  },
};

export default familyService;
