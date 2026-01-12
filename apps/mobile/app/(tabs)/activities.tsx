import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Modal,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { colors, getSpeciesConfig } from "../../src/lib/constants";
import { useCurrentVolunteer } from "../../src/context/VolunteerContext";
import { useActivityHistory } from "../../src/hooks/useActivityHistory";
import { VolunteerActivityHistoryResponse } from "../../src/lib/api";

// Activity type emoji map
const activityTypeEmoji: Record<string, string> = {
  walk: "🚶",
  feed: "🍽️",
  clean: "🧹",
  groom: "✂️",
  play: "🎾",
  medical: "💊",
  transport: "🚗",
  training: "🎓",
  photo: "📸",
  other: "📝",
};

function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
}

function formatRelativeDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  return `${Math.floor(diffDays / 30)} months ago`;
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

type FilterType = "activityType" | "shelter" | "animal";

interface FilterModalProps {
  visible: boolean;
  onClose: () => void;
  filterType: FilterType;
  options: VolunteerActivityHistoryResponse["filterOptions"];
  selectedValue: string;
  onSelect: (value: string) => void;
}

function FilterModal({
  visible,
  onClose,
  filterType,
  options,
  selectedValue,
  onSelect,
}: FilterModalProps) {
  const getTitle = () => {
    switch (filterType) {
      case "activityType":
        return "Filter by Activity Type";
      case "shelter":
        return "Filter by Shelter";
      case "animal":
        return "Filter by Animal";
    }
  };

  const getOptions = () => {
    switch (filterType) {
      case "activityType":
        return options.activityTypes.map((o) => ({
          id: o.value,
          label: `${activityTypeEmoji[o.value] || "📝"} ${o.label}`,
          count: o.count,
        }));
      case "shelter":
        return options.shelters.map((o) => ({
          id: o.id,
          label: o.name,
          count: o.count,
        }));
      case "animal":
        return options.animals.map((o) => ({
          id: o.id,
          label: `${getSpeciesConfig(o.species).emoji} ${o.name}`,
          count: o.count,
        }));
    }
  };

  const items = getOptions();

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>{getTitle()}</Text>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={24} color={colors.gray[600]} />
          </TouchableOpacity>
        </View>

        <FlatList
          data={[{ id: "", label: "All", count: null }, ...items]}
          keyExtractor={(item) => item.id || "all"}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.filterOption,
                selectedValue === item.id && styles.filterOptionSelected,
              ]}
              onPress={() => {
                onSelect(item.id);
                onClose();
              }}
            >
              <Text
                style={[
                  styles.filterOptionText,
                  selectedValue === item.id && styles.filterOptionTextSelected,
                ]}
              >
                {item.label}
              </Text>
              {item.count !== null && (
                <Text style={styles.filterOptionCount}>({item.count})</Text>
              )}
              {selectedValue === item.id && (
                <Ionicons name="checkmark" size={20} color={colors.primary[600]} />
              )}
            </TouchableOpacity>
          )}
        />
      </View>
    </Modal>
  );
}

export default function ActivitiesScreen() {
  const { volunteer } = useCurrentVolunteer();

  // Filters
  const [activityType, setActivityType] = useState("");
  const [shelterId, setShelterId] = useState("");
  const [animalId, setAnimalId] = useState("");
  const [page, setPage] = useState(1);

  // Filter modal
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [activeFilterType, setActiveFilterType] = useState<FilterType>("activityType");

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [activityType, shelterId, animalId]);

  const { data, loading, error, refetch } = useActivityHistory({
    volunteerId: volunteer?.id || null,
    activityType,
    shelterId,
    animalId,
    page,
    pageSize: 20,
  });

  const openFilterModal = (type: FilterType) => {
    setActiveFilterType(type);
    setFilterModalVisible(true);
  };

  const getSelectedFilterValue = () => {
    switch (activeFilterType) {
      case "activityType":
        return activityType;
      case "shelter":
        return shelterId;
      case "animal":
        return animalId;
    }
  };

  const handleFilterSelect = (value: string) => {
    switch (activeFilterType) {
      case "activityType":
        setActivityType(value);
        break;
      case "shelter":
        setShelterId(value);
        break;
      case "animal":
        setAnimalId(value);
        break;
    }
  };

  const clearFilters = () => {
    setActivityType("");
    setShelterId("");
    setAnimalId("");
    setPage(1);
  };

  const hasActiveFilters = activityType || shelterId || animalId;

  const getActiveFilterLabel = (type: FilterType, value: string): string => {
    if (!value || !data?.filterOptions) return "";
    switch (type) {
      case "activityType":
        const actType = data.filterOptions.activityTypes.find((o) => o.value === value);
        return actType?.label || "";
      case "shelter":
        const shelter = data.filterOptions.shelters.find((o) => o.id === value);
        return shelter?.name || "";
      case "animal":
        const animal = data.filterOptions.animals.find((o) => o.id === value);
        return animal?.name || "";
    }
  };

  const renderActivity = ({ item }: { item: VolunteerActivityHistoryResponse["activities"][0] }) => {
    const speciesConfig = item.animal ? getSpeciesConfig(item.animal.species) : null;

    return (
      <View style={styles.activityCard}>
        <View style={styles.activityIcon}>
          <Text style={styles.activityEmoji}>
            {activityTypeEmoji[item.activityType] || "📝"}
          </Text>
        </View>

        <View style={styles.activityContent}>
          <View style={styles.activityHeader}>
            <Text style={styles.activityType}>
              {item.activityType.charAt(0).toUpperCase() + item.activityType.slice(1)}
            </Text>
            <Text style={styles.activityDuration}>{formatDuration(item.durationMinutes)}</Text>
          </View>

          {item.animal && (
            <View style={styles.activityAnimal}>
              <Text style={styles.animalEmoji}>{speciesConfig?.emoji}</Text>
              <Text style={styles.animalName}>{item.animal.name}</Text>
              {item.animal.breed && (
                <Text style={styles.animalBreed}>({item.animal.breed})</Text>
              )}
            </View>
          )}

          {item.shelter && (
            <Text style={styles.activityShelter}>
              {item.shelter.name} - {item.shelter.city}
            </Text>
          )}

          {item.notes && <Text style={styles.activityNotes}>{item.notes}</Text>}
        </View>

        <View style={styles.activityDate}>
          <Text style={styles.relativeDate}>{formatRelativeDate(item.performedAt)}</Text>
          <Text style={styles.absoluteDate}>{formatDate(item.performedAt)}</Text>
        </View>
      </View>
    );
  };

  if (!volunteer) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.emptyState}>
          <Ionicons name="person-outline" size={48} color={colors.gray[400]} />
          <Text style={styles.emptyTitle}>No Volunteer Selected</Text>
          <Text style={styles.emptyText}>Please select a volunteer to view activity history.</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView style={styles.scrollView} stickyHeaderIndices={[2]}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>My Activities</Text>
          <Text style={styles.subtitle}>Your activity history across all animals</Text>
        </View>

        {/* Stats Overview */}
        {data?.stats && (
          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{data.stats.totalActivities}</Text>
              <Text style={styles.statLabel}>Activities</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={[styles.statValue, { color: colors.primary[600] }]}>
                {data.stats.totalHours}h
              </Text>
              <Text style={styles.statLabel}>Total Time</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={[styles.statValue, { color: colors.green[600] }]}>
                {data.stats.uniqueAnimals}
              </Text>
              <Text style={styles.statLabel}>Animals</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={[styles.statValue, { color: colors.blue[600] }]}>
                {data.stats.uniqueShelters}
              </Text>
              <Text style={styles.statLabel}>Shelters</Text>
            </View>
          </View>
        )}

        {/* Filters */}
        <View style={styles.filtersContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtersScroll}>
            <TouchableOpacity
              style={[styles.filterChip, activityType && styles.filterChipActive]}
              onPress={() => openFilterModal("activityType")}
            >
              <Text style={[styles.filterChipText, activityType && styles.filterChipTextActive]}>
                {activityType ? getActiveFilterLabel("activityType", activityType) : "Activity Type"}
              </Text>
              <Ionicons
                name="chevron-down"
                size={16}
                color={activityType ? colors.primary[600] : colors.gray[500]}
              />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.filterChip, shelterId && styles.filterChipActive]}
              onPress={() => openFilterModal("shelter")}
            >
              <Text style={[styles.filterChipText, shelterId && styles.filterChipTextActive]}>
                {shelterId ? getActiveFilterLabel("shelter", shelterId) : "Shelter"}
              </Text>
              <Ionicons
                name="chevron-down"
                size={16}
                color={shelterId ? colors.primary[600] : colors.gray[500]}
              />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.filterChip, animalId && styles.filterChipActive]}
              onPress={() => openFilterModal("animal")}
            >
              <Text style={[styles.filterChipText, animalId && styles.filterChipTextActive]}>
                {animalId ? getActiveFilterLabel("animal", animalId) : "Animal"}
              </Text>
              <Ionicons
                name="chevron-down"
                size={16}
                color={animalId ? colors.primary[600] : colors.gray[500]}
              />
            </TouchableOpacity>

            {hasActiveFilters && (
              <TouchableOpacity style={styles.clearFiltersButton} onPress={clearFilters}>
                <Text style={styles.clearFiltersText}>Clear</Text>
                <Ionicons name="close-circle" size={16} color={colors.gray[500]} />
              </TouchableOpacity>
            )}
          </ScrollView>
        </View>

        {/* Activity List */}
        {loading && !data ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator color={colors.primary[600]} />
          </View>
        ) : error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity style={styles.retryButton} onPress={refetch}>
              <Text style={styles.retryButtonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : data?.activities && data.activities.length > 0 ? (
          <View style={styles.activitiesList}>
            {data.activities.map((activity) => (
              <View key={activity.id}>{renderActivity({ item: activity })}</View>
            ))}

            {/* Pagination */}
            {data.pagination && data.pagination.totalPages > 1 && (
              <View style={styles.pagination}>
                <TouchableOpacity
                  style={[styles.pageButton, page === 1 && styles.pageButtonDisabled]}
                  onPress={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  <Text style={styles.pageButtonText}>Previous</Text>
                </TouchableOpacity>

                <Text style={styles.pageInfo}>
                  Page {data.pagination.page} of {data.pagination.totalPages}
                </Text>

                <TouchableOpacity
                  style={[
                    styles.pageButton,
                    page >= data.pagination.totalPages && styles.pageButtonDisabled,
                  ]}
                  onPress={() => setPage((p) => Math.min(data.pagination.totalPages, p + 1))}
                  disabled={page >= data.pagination.totalPages}
                >
                  <Text style={styles.pageButtonText}>Next</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="clipboard-outline" size={48} color={colors.gray[400]} />
            <Text style={styles.emptyTitle}>No Activities Found</Text>
            <Text style={styles.emptyText}>
              {hasActiveFilters
                ? "No activities match your filters. Try adjusting them."
                : "No activity history recorded yet."}
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Filter Modal */}
      {data?.filterOptions && (
        <FilterModal
          visible={filterModalVisible}
          onClose={() => setFilterModalVisible(false)}
          filterType={activeFilterType}
          options={data.filterOptions}
          selectedValue={getSelectedFilterValue()}
          onSelect={handleFilterSelect}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.gray[50],
  },
  scrollView: {
    flex: 1,
  },
  header: {
    padding: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[200],
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: colors.gray[900],
  },
  subtitle: {
    fontSize: 14,
    color: colors.gray[500],
    marginTop: 4,
  },
  statsContainer: {
    flexDirection: "row",
    padding: 16,
    gap: 8,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.gray[200],
  },
  statValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.gray[900],
  },
  statLabel: {
    fontSize: 11,
    color: colors.gray[500],
    marginTop: 2,
  },
  filtersContainer: {
    backgroundColor: "#fff",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[200],
  },
  filtersScroll: {
    paddingHorizontal: 16,
  },
  filterChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: colors.gray[100],
    borderRadius: 20,
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: colors.primary[50],
    borderWidth: 1,
    borderColor: colors.primary[200],
  },
  filterChipText: {
    fontSize: 14,
    color: colors.gray[700],
  },
  filterChipTextActive: {
    color: colors.primary[700],
    fontWeight: "500",
  },
  clearFiltersButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  clearFiltersText: {
    fontSize: 14,
    color: colors.gray[500],
  },
  loadingContainer: {
    padding: 40,
    alignItems: "center",
  },
  errorContainer: {
    padding: 40,
    alignItems: "center",
  },
  errorText: {
    color: colors.red[600],
    marginBottom: 16,
  },
  retryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: colors.primary[600],
    borderRadius: 8,
  },
  retryButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
  activitiesList: {
    padding: 16,
  },
  activityCard: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.gray[200],
  },
  activityIcon: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: colors.gray[100],
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  activityEmoji: {
    fontSize: 22,
  },
  activityContent: {
    flex: 1,
  },
  activityHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  activityType: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.gray[900],
  },
  activityDuration: {
    fontSize: 13,
    color: colors.gray[500],
  },
  activityAnimal: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  animalEmoji: {
    fontSize: 14,
  },
  animalName: {
    fontSize: 14,
    fontWeight: "500",
    color: colors.gray[700],
  },
  animalBreed: {
    fontSize: 13,
    color: colors.gray[500],
  },
  activityShelter: {
    fontSize: 13,
    color: colors.gray[500],
    marginTop: 2,
  },
  activityNotes: {
    fontSize: 13,
    color: colors.gray[600],
    fontStyle: "italic",
    marginTop: 6,
  },
  activityDate: {
    alignItems: "flex-end",
  },
  relativeDate: {
    fontSize: 13,
    fontWeight: "500",
    color: colors.gray[700],
  },
  absoluteDate: {
    fontSize: 11,
    color: colors.gray[500],
    marginTop: 2,
  },
  pagination: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 16,
  },
  pageButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.gray[300],
  },
  pageButtonDisabled: {
    opacity: 0.5,
  },
  pageButtonText: {
    fontSize: 14,
    color: colors.gray[700],
  },
  pageInfo: {
    fontSize: 14,
    color: colors.gray[600],
  },
  emptyState: {
    padding: 40,
    alignItems: "center",
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.gray[900],
    marginTop: 16,
  },
  emptyText: {
    fontSize: 14,
    color: colors.gray[500],
    textAlign: "center",
    marginTop: 8,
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
  filterOption: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[100],
  },
  filterOptionSelected: {
    backgroundColor: colors.primary[50],
  },
  filterOptionText: {
    flex: 1,
    fontSize: 16,
    color: colors.gray[900],
  },
  filterOptionTextSelected: {
    color: colors.primary[700],
    fontWeight: "500",
  },
  filterOptionCount: {
    fontSize: 14,
    color: colors.gray[500],
    marginRight: 8,
  },
});
