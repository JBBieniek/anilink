import React from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useCurrentVolunteer } from "../../src/context/VolunteerContext";
import { useMyAnimals } from "../../src/hooks/useActivities";
import { Card, CardBody } from "../../src/components/ui/Card";
import { StatusBadge, Badge } from "../../src/components/ui/Badge";
import { PageLoading } from "../../src/components/ui/Loading";
import { ErrorMessage, EmptyState } from "../../src/components/ui/Error";
import {
  colors,
  getSpeciesConfig,
  activityTypeEmoji,
  activityTypeLabels,
  traitLabels,
} from "../../src/lib/constants";
import type { MyAnimalResponse } from "../../src/lib/api";

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
}

function AnimalCard({
  animal,
  onPress,
}: {
  animal: MyAnimalResponse;
  onPress: () => void;
}) {
  const species = getSpeciesConfig(animal.species);

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      <Card style={[styles.card, { backgroundColor: species.cardBg }]}>
        <CardBody>
          <View style={styles.cardHeader}>
            <View style={[styles.avatarContainer, { backgroundColor: species.accentBg }]}>
              <Text style={styles.avatarEmoji}>{species.emoji}</Text>
            </View>
            <View style={styles.cardInfo}>
              <View style={styles.nameRow}>
                <Text style={styles.animalName}>{animal.name}</Text>
                <View style={[styles.speciesBadge, { backgroundColor: species.accentBg }]}>
                  <Text style={[styles.speciesBadgeText, { color: species.text }]}>
                    {species.emoji} {species.label}
                  </Text>
                </View>
              </View>
              <Text style={styles.animalMeta}>
                {animal.breed || "Unknown breed"} · {animal.shelter.name}
              </Text>
              <View style={styles.statsRow}>
                <Badge variant="primary" size="sm">
                  {animal.myErrandCount}{" "}
                  {animal.myErrandCount === 1 ? "errand" : "errands"}
                </Badge>
                <Text style={styles.lastDate}>
                  Last: {formatDate(animal.lastErrandDate)}
                </Text>
              </View>
            </View>
            <StatusBadge status={animal.status} />
          </View>

          {/* Traits */}
          {animal.traits && animal.traits.length > 0 && (
            <View style={styles.traitsRow}>
              {animal.traits.slice(0, 3).map((trait) => (
                <Badge key={trait} variant="default" size="sm">
                  {traitLabels[trait] || trait}
                </Badge>
              ))}
              {animal.traits.length > 3 && (
                <Text style={styles.moreTraits}>
                  +{animal.traits.length - 3}
                </Text>
              )}
            </View>
          )}

          {/* Recent Activities */}
          {animal.recentActivities.length > 0 && (
            <View style={styles.activitiesSection}>
              <Text style={styles.activitiesLabel}>Recent Activity</Text>
              <View style={styles.activitiesList}>
                {animal.recentActivities.slice(0, 3).map((activity) => (
                  <View key={activity.id} style={styles.activityItem}>
                    <Text style={styles.activityEmoji}>
                      {activityTypeEmoji[activity.activityType] || "📝"}
                    </Text>
                    <Text style={styles.activityText}>
                      {activityTypeLabels[activity.activityType] ||
                        activity.activityType}{" "}
                      · {formatDuration(activity.durationMinutes)}
                    </Text>
                    <Text style={styles.activityDate}>
                      {formatDate(activity.performedAt)}
                    </Text>
                  </View>
                ))}
              </View>
              {animal.totalActivities > 3 && (
                <Text style={styles.viewAll}>
                  View all {animal.totalActivities} activities →
                </Text>
              )}
            </View>
          )}

          {animal.recentActivities.length === 0 && (
            <View style={styles.noActivities}>
              <Text style={styles.noActivitiesText}>
                No activity history yet
              </Text>
            </View>
          )}
        </CardBody>
      </Card>
    </TouchableOpacity>
  );
}

export default function MyAnimalsScreen() {
  const router = useRouter();
  const { volunteer } = useCurrentVolunteer();
  const { animals, loading, error, refetch } = useMyAnimals(volunteer?.id);

  if (loading && animals.length === 0) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <PageLoading message="Loading your animals..." />
      </SafeAreaView>
    );
  }

  if (error && animals.length === 0) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <ErrorMessage message={error} onRetry={refetch} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>My Animals</Text>
        <Text style={styles.subtitle}>
          Animals you've worked with through errands
        </Text>
      </View>

      {animals.length === 0 ? (
        <EmptyState
          title="No Animals Yet"
          message="Claim and work on errands to build connections with animals."
          icon="🐾"
        />
      ) : (
        <FlatList
          data={animals}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <AnimalCard
              animal={item}
              onPress={() => router.push(`/animals/${item.id}`)}
            />
          )}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={loading} onRefresh={refetch} />
          }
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
  header: {
    padding: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[200],
  },
  backButton: {
    marginBottom: 8,
  },
  backText: {
    fontSize: 16,
    color: colors.primary[600],
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: colors.gray[900],
  },
  subtitle: {
    fontSize: 14,
    color: colors.gray[500],
    marginTop: 4,
  },
  list: {
    padding: 16,
  },
  card: {
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  avatarContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: colors.gray[100],
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  avatarEmoji: {
    fontSize: 28,
  },
  cardInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },
  animalName: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.gray[900],
  },
  speciesBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  speciesBadgeText: {
    fontSize: 12,
    fontWeight: "500",
  },
  animalMeta: {
    fontSize: 13,
    color: colors.gray[500],
    marginTop: 2,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
    gap: 8,
  },
  lastDate: {
    fontSize: 12,
    color: colors.gray[400],
  },
  traitsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.gray[100],
  },
  moreTraits: {
    fontSize: 12,
    color: colors.gray[400],
    alignSelf: "center",
  },
  activitiesSection: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.gray[100],
  },
  activitiesLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.gray[500],
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  activitiesList: {
    gap: 6,
  },
  activityItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  activityEmoji: {
    fontSize: 14,
    marginRight: 6,
  },
  activityText: {
    flex: 1,
    fontSize: 13,
    color: colors.gray[700],
  },
  activityDate: {
    fontSize: 11,
    color: colors.gray[400],
  },
  viewAll: {
    marginTop: 8,
    fontSize: 13,
    color: colors.primary[600],
    fontWeight: "500",
  },
  noActivities: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.gray[100],
  },
  noActivitiesText: {
    fontSize: 13,
    color: colors.gray[400],
    fontStyle: "italic",
  },
});
