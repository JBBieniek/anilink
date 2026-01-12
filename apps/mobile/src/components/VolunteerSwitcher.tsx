import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../lib/constants";
import { useVolunteerContext } from "../context/VolunteerContext";
import { VolunteerResponse } from "../lib/api";

interface VolunteerSwitcherProps {
  compact?: boolean;
}

export function VolunteerSwitcher({ compact = false }: VolunteerSwitcherProps) {
  const [modalVisible, setModalVisible] = useState(false);
  const { currentVolunteer, allVolunteers, loading, switchVolunteer } = useVolunteerContext();

  const handleSelect = async (volunteer: VolunteerResponse) => {
    await switchVolunteer(volunteer.id);
    setModalVisible(false);
  };

  const renderVolunteerItem = ({ item }: { item: VolunteerResponse }) => {
    const isSelected = currentVolunteer?.id === item.id;
    return (
      <TouchableOpacity
        style={[styles.volunteerItem, isSelected && styles.volunteerItemSelected]}
        onPress={() => handleSelect(item)}
        activeOpacity={0.7}
      >
        <View style={styles.volunteerAvatar}>
          <Text style={styles.volunteerAvatarText}>
            {item.user?.name?.charAt(0).toUpperCase() || "V"}
          </Text>
        </View>
        <View style={styles.volunteerInfo}>
          <Text style={[styles.volunteerName, isSelected && styles.volunteerNameSelected]}>
            {item.user?.name || "Unknown Volunteer"}
          </Text>
          <Text style={styles.volunteerMeta}>
            {item.shelter?.name || "No shelter"} - Grade: {item.grade ?? "Unrated"}
          </Text>
          <Text style={styles.volunteerStats}>
            {item._count?.errands || 0} errands - {item._count?.activities || 0} activities
          </Text>
        </View>
        {isSelected && (
          <Ionicons name="checkmark-circle" size={24} color={colors.primary[600]} />
        )}
      </TouchableOpacity>
    );
  };

  if (compact) {
    return (
      <TouchableOpacity
        style={styles.compactTrigger}
        onPress={() => setModalVisible(true)}
        activeOpacity={0.7}
      >
        <View style={styles.compactAvatar}>
          <Text style={styles.compactAvatarText}>
            {currentVolunteer?.user?.name?.charAt(0).toUpperCase() || "?"}
          </Text>
        </View>
        <Ionicons name="swap-horizontal" size={16} color={colors.gray[500]} />
      </TouchableOpacity>
    );
  }

  return (
    <>
      <TouchableOpacity
        style={styles.trigger}
        onPress={() => setModalVisible(true)}
        activeOpacity={0.7}
      >
        <View style={styles.triggerContent}>
          <View style={styles.triggerAvatar}>
            <Text style={styles.triggerAvatarText}>
              {currentVolunteer?.user?.name?.charAt(0).toUpperCase() || "?"}
            </Text>
          </View>
          <View style={styles.triggerInfo}>
            <Text style={styles.triggerLabel}>Testing as:</Text>
            <Text style={styles.triggerName}>
              {currentVolunteer?.user?.name || "Select Volunteer"}
            </Text>
          </View>
          <Ionicons name="chevron-down" size={20} color={colors.gray[500]} />
        </View>
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Switch Volunteer</Text>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Ionicons name="close" size={24} color={colors.gray[600]} />
            </TouchableOpacity>
          </View>

          <Text style={styles.modalSubtitle}>
            Select a volunteer to test the app as that user
          </Text>

          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator color={colors.primary[600]} />
            </View>
          ) : (
            <FlatList
              data={allVolunteers}
              renderItem={renderVolunteerItem}
              keyExtractor={(item) => item.id}
              style={styles.volunteerList}
              contentContainerStyle={styles.volunteerListContent}
            />
          )}
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    backgroundColor: colors.primary[50],
    borderWidth: 1,
    borderColor: colors.primary[200],
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  triggerContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  triggerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary[600],
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  triggerAvatarText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  triggerInfo: {
    flex: 1,
  },
  triggerLabel: {
    fontSize: 12,
    color: colors.primary[600],
    fontWeight: "500",
  },
  triggerName: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.gray[900],
  },
  compactTrigger: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  compactAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primary[600],
    alignItems: "center",
    justifyContent: "center",
  },
  compactAvatarText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "#fff",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[200],
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.gray[900],
  },
  modalSubtitle: {
    fontSize: 14,
    color: colors.gray[500],
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.gray[50],
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  volunteerList: {
    flex: 1,
  },
  volunteerListContent: {
    paddingVertical: 8,
  },
  volunteerItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[100],
  },
  volunteerItemSelected: {
    backgroundColor: colors.primary[50],
  },
  volunteerAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.gray[200],
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  volunteerAvatarText: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.gray[600],
  },
  volunteerInfo: {
    flex: 1,
  },
  volunteerName: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.gray[900],
    marginBottom: 2,
  },
  volunteerNameSelected: {
    color: colors.primary[700],
  },
  volunteerMeta: {
    fontSize: 13,
    color: colors.gray[500],
    marginBottom: 2,
  },
  volunteerStats: {
    fontSize: 12,
    color: colors.gray[400],
  },
});

export default VolunteerSwitcher;
