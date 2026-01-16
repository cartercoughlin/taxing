import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Button, Input, Card, Select } from '@/components/common';
import { useFamily } from '@/hooks/useFamily';
import { useAuth } from '@/hooks/useAuth';
import { Family, FamilyMember, FamilyRole } from '@/types';

const ROLE_OPTIONS = [
  { value: 'admin', label: 'Admin', description: 'Full access to manage family and items' },
  { value: 'member', label: 'Member', description: 'Can add and edit items' },
  { value: 'viewer', label: 'Viewer', description: 'Can only view items' },
];

export const FamilyScreen: React.FC = () => {
  const { user } = useAuth();
  const {
    families,
    currentFamily,
    createFamily,
    selectFamily,
    inviteMember,
    removeMember,
    updateMemberRole,
    leaveFamily,
    isAdmin,
    isLoading,
  } = useFamily();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [newFamilyName, setNewFamilyName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<FamilyRole>('member');

  const handleCreateFamily = async () => {
    if (!newFamilyName.trim()) {
      Alert.alert('Error', 'Please enter a family name');
      return;
    }

    const family = await createFamily(newFamilyName);
    if (family) {
      setShowCreateModal(false);
      setNewFamilyName('');
      selectFamily(family);
    }
  };

  const handleInviteMember = async () => {
    if (!inviteEmail.trim()) {
      Alert.alert('Error', 'Please enter an email address');
      return;
    }

    if (!currentFamily) return;

    const success = await inviteMember(currentFamily.id, inviteEmail, inviteRole);
    if (success) {
      setShowInviteModal(false);
      setInviteEmail('');
      setInviteRole('member');
      Alert.alert('Success', 'Invitation sent!');
    }
  };

  const handleRemoveMember = (member: FamilyMember) => {
    if (!currentFamily) return;

    Alert.alert(
      'Remove Member',
      `Remove ${member.user.firstName} ${member.user.lastName} from the family?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => removeMember(currentFamily.id, member.id),
        },
      ]
    );
  };

  const handleLeaveFamily = () => {
    if (!currentFamily) return;

    Alert.alert(
      'Leave Family',
      `Are you sure you want to leave "${currentFamily.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Leave',
          style: 'destructive',
          onPress: async () => {
            const success = await leaveFamily(currentFamily.id);
            if (success) {
              selectFamily(null);
            }
          },
        },
      ]
    );
  };

  const getRoleColor = (role: FamilyRole) => {
    switch (role) {
      case 'admin':
        return '#805ad5';
      case 'member':
        return '#3182ce';
      case 'viewer':
        return '#718096';
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Family Sharing</Text>
          <Text style={styles.subtitle}>
            Share your tax write-offs with family members
          </Text>
        </View>

        {/* Family Selector */}
        <View style={styles.familySelector}>
          <Text style={styles.sectionTitle}>Your Families</Text>

          {families.length > 0 ? (
            <View style={styles.familyList}>
              {families.map((family) => (
                <TouchableOpacity
                  key={family.id}
                  style={[
                    styles.familyItem,
                    currentFamily?.id === family.id && styles.familyItemActive,
                  ]}
                  onPress={() => selectFamily(family)}
                >
                  <View style={styles.familyItemContent}>
                    <Ionicons
                      name="people"
                      size={24}
                      color={currentFamily?.id === family.id ? '#1a365d' : '#718096'}
                    />
                    <View style={styles.familyItemInfo}>
                      <Text
                        style={[
                          styles.familyItemName,
                          currentFamily?.id === family.id &&
                            styles.familyItemNameActive,
                        ]}
                      >
                        {family.name}
                      </Text>
                      <Text style={styles.familyItemMembers}>
                        {family.members.length} member
                        {family.members.length !== 1 ? 's' : ''}
                      </Text>
                    </View>
                  </View>
                  {currentFamily?.id === family.id && (
                    <Ionicons name="checkmark-circle" size={24} color="#38a169" />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            <View style={styles.emptyFamilies}>
              <Ionicons name="people-outline" size={48} color="#cbd5e0" />
              <Text style={styles.emptyText}>No families yet</Text>
            </View>
          )}

          <Button
            title="Create New Family"
            onPress={() => setShowCreateModal(true)}
            variant="outline"
            fullWidth
            style={styles.createButton}
          />
        </View>

        {/* Current Family Details */}
        {currentFamily && (
          <View style={styles.familyDetails}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Members</Text>
              {isAdmin(currentFamily.id) && (
                <TouchableOpacity
                  style={styles.inviteButton}
                  onPress={() => setShowInviteModal(true)}
                >
                  <Ionicons name="person-add" size={20} color="#2b6cb0" />
                  <Text style={styles.inviteButtonText}>Invite</Text>
                </TouchableOpacity>
              )}
            </View>

            <Card style={styles.membersCard}>
              {currentFamily.members.map((member) => (
                <View key={member.id} style={styles.memberItem}>
                  <View style={styles.memberInfo}>
                    <View style={styles.memberAvatar}>
                      <Text style={styles.memberInitials}>
                        {member.user.firstName[0]}
                        {member.user.lastName[0]}
                      </Text>
                    </View>
                    <View style={styles.memberDetails}>
                      <Text style={styles.memberName}>
                        {member.user.firstName} {member.user.lastName}
                        {member.userId === user?.id && ' (You)'}
                      </Text>
                      <Text style={styles.memberEmail}>{member.user.email}</Text>
                    </View>
                  </View>
                  <View style={styles.memberActions}>
                    <View
                      style={[
                        styles.roleBadge,
                        { backgroundColor: `${getRoleColor(member.role)}20` },
                      ]}
                    >
                      <Text
                        style={[
                          styles.roleText,
                          { color: getRoleColor(member.role) },
                        ]}
                      >
                        {member.role}
                      </Text>
                    </View>
                    {isAdmin(currentFamily.id) && member.userId !== user?.id && (
                      <TouchableOpacity
                        onPress={() => handleRemoveMember(member)}
                        style={styles.removeButton}
                      >
                        <Ionicons name="close-circle" size={20} color="#c53030" />
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              ))}
            </Card>

            {/* Pending Invitations */}
            {currentFamily.invitations.filter((i) => i.status === 'pending').length >
              0 && (
              <View style={styles.invitationsSection}>
                <Text style={styles.sectionTitle}>Pending Invitations</Text>
                <Card style={styles.invitationsCard}>
                  {currentFamily.invitations
                    .filter((i) => i.status === 'pending')
                    .map((invitation) => (
                      <View key={invitation.id} style={styles.invitationItem}>
                        <View style={styles.invitationInfo}>
                          <Ionicons
                            name="mail-outline"
                            size={20}
                            color="#718096"
                          />
                          <Text style={styles.invitationEmail}>
                            {invitation.email}
                          </Text>
                        </View>
                        <Text style={styles.invitationRole}>{invitation.role}</Text>
                      </View>
                    ))}
                </Card>
              </View>
            )}

            {/* Leave Family Button */}
            {!isAdmin(currentFamily.id) && (
              <Button
                title="Leave Family"
                onPress={handleLeaveFamily}
                variant="danger"
                fullWidth
                style={styles.leaveButton}
              />
            )}
          </View>
        )}
      </ScrollView>

      {/* Create Family Modal */}
      <Modal
        visible={showCreateModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowCreateModal(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Create Family</Text>
            <TouchableOpacity onPress={() => setShowCreateModal(false)}>
              <Ionicons name="close" size={24} color="#2d3748" />
            </TouchableOpacity>
          </View>
          <View style={styles.modalContent}>
            <Input
              label="Family Name"
              value={newFamilyName}
              onChangeText={setNewFamilyName}
              placeholder="e.g., Smith Family"
            />
            <Button
              title="Create Family"
              onPress={handleCreateFamily}
              loading={isLoading}
              fullWidth
            />
          </View>
        </SafeAreaView>
      </Modal>

      {/* Invite Member Modal */}
      <Modal
        visible={showInviteModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowInviteModal(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Invite Member</Text>
            <TouchableOpacity onPress={() => setShowInviteModal(false)}>
              <Ionicons name="close" size={24} color="#2d3748" />
            </TouchableOpacity>
          </View>
          <View style={styles.modalContent}>
            <Input
              label="Email Address"
              value={inviteEmail}
              onChangeText={setInviteEmail}
              placeholder="Enter email address"
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <Select
              label="Role"
              value={inviteRole}
              options={ROLE_OPTIONS}
              onValueChange={(value) => setInviteRole(value as FamilyRole)}
            />
            <Button
              title="Send Invitation"
              onPress={handleInviteMember}
              loading={isLoading}
              fullWidth
            />
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f7fafc',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1a365d',
  },
  subtitle: {
    fontSize: 14,
    color: '#718096',
    marginTop: 4,
  },
  familySelector: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2d3748',
    marginBottom: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  familyList: {
    gap: 8,
    marginBottom: 16,
  },
  familyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: '#e2e8f0',
  },
  familyItemActive: {
    borderColor: '#1a365d',
  },
  familyItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  familyItemInfo: {},
  familyItemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2d3748',
  },
  familyItemNameActive: {
    color: '#1a365d',
  },
  familyItemMembers: {
    fontSize: 13,
    color: '#718096',
    marginTop: 2,
  },
  emptyFamilies: {
    alignItems: 'center',
    padding: 32,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 14,
    color: '#718096',
    marginTop: 12,
  },
  createButton: {
    marginTop: 8,
  },
  familyDetails: {},
  inviteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  inviteButtonText: {
    fontSize: 14,
    color: '#2b6cb0',
    fontWeight: '500',
  },
  membersCard: {
    padding: 0,
  },
  memberItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  memberInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  memberAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#ebf8ff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  memberInitials: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2b6cb0',
  },
  memberDetails: {
    flex: 1,
  },
  memberName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#2d3748',
  },
  memberEmail: {
    fontSize: 13,
    color: '#718096',
    marginTop: 2,
  },
  memberActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  roleBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  roleText: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  removeButton: {
    padding: 4,
  },
  invitationsSection: {
    marginTop: 24,
  },
  invitationsCard: {
    padding: 0,
  },
  invitationItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  invitationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  invitationEmail: {
    fontSize: 14,
    color: '#4a5568',
  },
  invitationRole: {
    fontSize: 12,
    color: '#718096',
    textTransform: 'capitalize',
  },
  leaveButton: {
    marginTop: 24,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a365d',
  },
  modalContent: {
    padding: 20,
  },
});

export default FamilyScreen;
