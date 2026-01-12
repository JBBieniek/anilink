import React from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAnimalActivity } from "../../src/hooks/useActivities";
import { Card, CardBody, CardHeader } from "../../src/components/ui/Card";
import { StatusBadge, Badge } from "../../src/components/ui/Badge";
import { Button } from "../../src/components/ui/Button";
import { PageLoading } from "../../src/components/ui/Loading";
import { ErrorMessage } from "../../src/components/ui/Error";
import {
  colors,
  getSpeciesConfig,
  activityTypeEmoji,
  activityTypeLabels,
  traitLabels,
} from "../../src/lib/constants";

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatRelativeDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
  return `${Math.floor(diffDays / 365)} years ago`;
}

function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
}

interface ActivityItemProps {
  activity: {
    id: string;
    activityType: string;
    durationMinutes: number;
    notes?: string | null;
    performedAt: string;
    volunteer: {
      id: string;
      name: string;
    };
  };
}

function ActivityItem({ activity }: ActivityItemProps) {
  const emoji = activityTypeEmoji[activity.activityType] || "📝";
  const label = activityTypeLabels[activity.activityType] || activity.activityType;

  return (
    <Card style={styles.activityCard}>
      <CardBody>
        <View style={styles.activityHeader}>
          <View style={styles.activityIconContainer}>
            <Text style={styles.activityEmoji}>{emoji}</Text>
          </View>
          <View style={styles.activityInfo}>
            <Text style={styles.activityType}>{label}</Text>
            <Text style={styles.activityMeta}>
              by {activity.volunteer.name} · {formatDuration(activity.durationMinutes)}
            </Text>
          </View>
          <Text style={styles.activityTime}>
            {formatRelativeDate(activity.performedAt)}
          </Text>
        </View>

        {activity.notes && (
          <View style={styles.notesContainer}>
            <Text style={styles.notesText}>{activity.notes}</Text>
          </View>
        )}

        <Text style={styles.fullDate}>{formatDate(activity.performedAt)}</Text>
      </CardBody>
    </Card>
  );
}

export default function AnimalDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data, loading, error, refetch, loadMore, hasMore } = useAnimalActivity(id);

  if (loading && !data) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <PageLoading message="Loading activity history..." />
      </SafeAreaView>
    );
  }

  if (error && !data) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <ErrorMessage message={error} onRetry={refetch} />
      </SafeAreaView>
    );
  }

  if (!data) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <ErrorMessage message="Animal not found" />
      </SafeAreaView>
    );
  }

  const { animal, activities, total } = data;
  const species = getSpeciesConfig(animal.species);

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <FlatList
        data={activities}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <>
            {/* Header */}
            <View style={styles.header}>
              <TouchableOpacity
                style={styles.backButton}
                onPress={() => router.back()}
              >
                <Text style={styles.backText}>← Back</Text>
              </TouchableOpacity>
            </View>

            {/* Animal Info */}
            <Card style={[styles.animalCard, { backgroundColor: species.cardBg }]}>
              <CardBody>
                <View style={styles.animalHeader}>
                  <View style={[styles.avatarContainer, { backgroundColor: species.accentBg }]}>
                    <Text style={styles.avatarEmoji}>{species.emoji}</Text>
                  </View>
                  <View style={styles.animalInfo}>
                    <View style={styles.nameRow}>
                      <Text style={styles.animalName}>{animal.name}</Text>
                      <View style={[styles.speciesBadge, { backgroundColor: species.accentBg }]}>
                        <Text style={[styles.speciesBadgeText, { color: species.text }]}>
                          {species.emoji} {species.label}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.animalMeta}>
                      {animal.breed || "Unknown breed"}
                      {animal.age && ` · ${animal.age} years old`}
                    </Text>
                    <View style={styles.shelterRow}>
                      <Text style={styles.shelterLabel}>📍</Text>
                      <Text style={styles.shelterName}>
                        {animal.shelter.name}, {animal.shelter.city}
                      </Text>
                    </View>
                  </View>
                  <StatusBadge status={animal.status} />
                </View>

                {/* Traits */}
                {animal.traits && animal.traits.length > 0 && (
                  <View style={styles.traitsSection}>
                    <Text style={styles.sectionLabel}>Traits</Text>
                    <View style={styles.traitsRow}>
                      {animal.traits.map((trait) => (
                        <Badge key={trait} variant="default" size="sm">
                          {traitLabels[trait] || trait}
                        </Badge>
                      ))}
                    </View>
                  </View>
                )}
              </CardBody>
            </Card>

            {/* Activity History Header */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Activity History</Text>
              <Text style={styles.activityCount}>
                {total} {total === 1 ? "activity" : "activities"}
              </Text>
            </View>
          </>
        }
        renderItem={({ item }) => <ActivityItem activity={item} />}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>📋</Text>
            <Text style={styles.emptyTitle}>No Activity History</Text>
            <Text style={styles.emptyMessage}>
              Activities with this animal will appear here.
            </Text>
          </View>
        }
        ListFooterComponent={
          hasMore ? (
            <Button
              variant="outline"
              onPress={loadMore}
              loading={loading}
              style={styles.loadMoreButton}
            >
              Load More
            </Button>
          ) : activities.length > 0 ? (
            <Text style={styles.endOfList}>— End of history —</Text>
          ) : null
        }
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={refetch} />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.gray[50],
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 8,
    backgroundColor: "#fff",
  },
  backButton: {
    alignSelf: "flex-start",
  },
  backText: {
    fontSize: 16,
    color: colors.primary[600],
  },
  listContent: {
    paddingBottom: 32,
  },
  animalCard: {
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 16,
  },
  animalHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  avatarContainer: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: colors.gray[100],
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  avatarEmoji: {
    fontSize: 36,
  },
  animalInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 2,
  },
  animalName: {
    fontSize: 24,
    fontWeight: "bold",
    color: colors.gray[900],
  },
  speciesBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  speciesBadgeText: {
    fontSize: 13,
    fontWeight: "600",
  },
  animalMeta: {
    fontSize: 14,
    color: colors.gray[500],
    marginTop: 2,
  },
  shelterRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
  },
  shelterLabel: {
    fontSize: 12,
    marginRight: 4,
  },
  shelterName: {
    fontSize: 13,
    color: colors.gray[600],
  },
  traitsSection: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.gray[100],
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.gray[500],
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  traitsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.gray[900],
  },
  activityCount: {
    fontSize: 14,
    color: colors.gray[500],
  },
  activityCard: {
    marginHorizontal: 16,
    marginBottom: 12,
  },
  activityHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  activityIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.primary[50],
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  activityEmoji: {
    fontSize: 20,
  },
  activityInfo: {
    flex: 1,
  },
  activityType: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.gray[900],
  },
  activityMeta: {
    fontSize: 13,
    color: colors.gray[500],
    marginTop: 2,
  },
  activityTime: {
    fontSize: 12,
    color: colors.gray[400],
  },
  notesContainer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.gray[100],
  },
  notesText: {
    fontSize: 14,
    color: colors.gray[700],
    lineHeight: 20,
  },
  fullDate: {
    marginTop: 8,
    fontSize: 11,
    color: colors.gray[400],
  },
  loadMoreButton: {
    marginHorizontal: 16,
    marginTop: 8,
  },
  endOfList: {
    textAlign: "center",
    fontSize: 12,
    color: colors.gray[400],
    marginTop: 16,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 48,
    paddingHorizontal: 32,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.gray[900],
    marginBottom: 8,
  },
  emptyMessage: {
    fontSize: 14,
    color: colors.gray[500],
    textAlign: "center",
  },
});
