import React, { useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  useAvailableErrands,
  useErrandHistory,
  useClaimErrand,
} from "../../src/hooks/useErrands";
import { useCurrentVolunteer } from "../../src/context/VolunteerContext";
import { Card, CardBody } from "../../src/components/ui/Card";
import { StatusBadge, Badge } from "../../src/components/ui/Badge";
import { Button } from "../../src/components/ui/Button";
import { PageLoading } from "../../src/components/ui/Loading";
import { ErrorMessage, EmptyState } from "../../src/components/ui/Error";
import { colors, offerTypeLabels, getSpeciesConfig } from "../../src/lib/constants";
import type { ErrandResponse } from "../../src/lib/api";

type Tab = "available" | "history";

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString(undefined, {
    weekday: "short",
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

function ErrandCard({
  errand,
  onClaim,
  claiming,
  showClaimButton,
}: {
  errand: ErrandResponse;
  onClaim?: () => void;
  claiming?: boolean;
  showClaimButton?: boolean;
}) {
  const typeLabel = offerTypeLabels[errand.offer?.type || "other"] || "Other";
  const species = errand.animal ? getSpeciesConfig(errand.animal.species) : null;

  return (
    <Card style={styles.card}>
      <CardBody>
        <View style={styles.cardHeader}>
          <View style={styles.cardLeft}>
            <View style={[styles.typeIcon, species && { backgroundColor: species.accentBg }]}>
              <Text style={styles.typeEmoji}>
                {species ? species.emoji : "🏠"}
              </Text>
            </View>
            <View style={styles.cardInfo}>
              <Text style={styles.errandName}>
                {errand.offer?.name || "Errand"}
              </Text>
              <Text style={styles.errandMeta}>
                {typeLabel} · {formatDate(errand.scheduledDate)}
              </Text>
              <Text style={styles.errandTime}>
                {errand.startTime} - {errand.endTime}
              </Text>
            </View>
          </View>
          <StatusBadge status={errand.status} />
        </View>

        {errand.animal && (
          <View style={styles.animalRow}>
            <Text style={styles.animalLabel}>Animal:</Text>
            <Text style={styles.animalName}>{errand.animal.name}</Text>
          </View>
        )}

        {errand.shelter && (
          <View style={styles.shelterRow}>
            <Text style={styles.shelterLabel}>At:</Text>
            <Text style={styles.shelterName}>{errand.shelter.name}</Text>
          </View>
        )}

        {showClaimButton && (
          <Button
            variant="primary"
            size="md"
            onPress={onClaim!}
            loading={claiming}
            style={styles.claimButton}
          >
            Claim This Errand
          </Button>
        )}
      </CardBody>
    </Card>
  );
}

function HistoryStats({
  stats,
}: {
  stats: {
    totalErrands: number;
    completedErrands: number;
    cancelledErrands: number;
    totalMinutes: number;
    byType: Record<string, number>;
  };
}) {
  return (
    <Card style={styles.statsCard}>
      <CardBody>
        <Text style={styles.statsTitle}>Summary</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{stats.completedErrands}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>
              {formatDuration(stats.totalMinutes)}
            </Text>
            <Text style={styles.statLabel}>Total Time</Text>
          </View>
          {stats.cancelledErrands > 0 && (
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { color: colors.yellow[600] }]}>
                {stats.cancelledErrands}
              </Text>
              <Text style={styles.statLabel}>Cancelled</Text>
            </View>
          )}
        </View>

        {Object.keys(stats.byType).length > 0 && (
          <View style={styles.byTypeSection}>
            <Text style={styles.byTypeTitle}>By Type</Text>
            <View style={styles.byTypeRow}>
              {Object.entries(stats.byType)
                .sort((a, b) => b[1] - a[1])
                .map(([type, count]) => (
                  <Badge key={type} style={styles.typeBadge}>
                    {offerTypeLabels[type] || type}: {count}
                  </Badge>
                ))}
            </View>
          </View>
        )}
      </CardBody>
    </Card>
  );
}

export default function ErrandsScreen() {
  const [activeTab, setActiveTab] = useState<Tab>("available");
  const { volunteer } = useCurrentVolunteer();

  const {
    errands: availableErrands,
    loading: availableLoading,
    error: availableError,
    refetch: refetchAvailable,
  } = useAvailableErrands();

  const {
    errands: historyErrands,
    stats: historyStats,
    loading: historyLoading,
    error: historyError,
    refetch: refetchHistory,
  } = useErrandHistory();

  const { claimErrand, loading: claiming } = useClaimErrand();
  const [claimingId, setClaimingId] = useState<string | null>(null);

  const handleClaimErrand = async (errandId: string) => {
    if (!volunteer) {
      Alert.alert("Error", "You must be a volunteer to claim errands");
      return;
    }

    setClaimingId(errandId);
    const result = await claimErrand(errandId, volunteer.id);
    setClaimingId(null);

    if (result) {
      Alert.alert("Success", "Errand claimed successfully!");
      refetchAvailable();
      refetchHistory();
    }
  };

  const loading = activeTab === "available" ? availableLoading : historyLoading;
  const error = activeTab === "available" ? availableError : historyError;
  const refetch =
    activeTab === "available" ? refetchAvailable : refetchHistory;

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.title}>Errands</Text>

        {/* Tabs */}
        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tab, activeTab === "available" && styles.tabActive]}
            onPress={() => setActiveTab("available")}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === "available" && styles.tabTextActive,
              ]}
            >
              Available
            </Text>
            {availableErrands.length > 0 && (
              <View style={styles.tabBadge}>
                <Text style={styles.tabBadgeText}>
                  {availableErrands.length}
                </Text>
              </View>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === "history" && styles.tabActive]}
            onPress={() => setActiveTab("history")}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === "history" && styles.tabTextActive,
              ]}
            >
              History
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {loading && (availableErrands.length === 0 || historyErrands.length === 0) ? (
        <PageLoading message="Loading errands..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={refetch} />
      ) : activeTab === "available" ? (
        availableErrands.length === 0 ? (
          <EmptyState
            title="No Available Errands"
            message="There are no errands available to claim right now."
            icon="📋"
          />
        ) : (
          <FlatList
            data={availableErrands}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <ErrandCard
                errand={item}
                onClaim={() => handleClaimErrand(item.id)}
                claiming={claimingId === item.id}
                showClaimButton
              />
            )}
            contentContainerStyle={styles.list}
            refreshControl={
              <RefreshControl refreshing={loading} onRefresh={refetch} />
            }
          />
        )
      ) : historyErrands.length === 0 ? (
        <EmptyState
          title="No History"
          message="No completed errands yet."
          icon="📊"
        />
      ) : (
        <FlatList
          data={historyErrands}
          keyExtractor={(item) => item.id}
          ListHeaderComponent={<HistoryStats stats={historyStats} />}
          renderItem={({ item }) => <ErrandCard errand={item} />}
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
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: colors.gray[900],
    marginBottom: 16,
  },
  tabs: {
    flexDirection: "row",
    backgroundColor: colors.gray[100],
    borderRadius: 10,
    padding: 4,
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 8,
  },
  tabActive: {
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  tabText: {
    fontSize: 15,
    fontWeight: "500",
    color: colors.gray[500],
  },
  tabTextActive: {
    color: colors.gray[900],
    fontWeight: "600",
  },
  tabBadge: {
    marginLeft: 6,
    backgroundColor: colors.primary[600],
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  tabBadgeText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#fff",
  },
  list: {
    padding: 16,
  },
  card: {
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  cardLeft: {
    flexDirection: "row",
    flex: 1,
  },
  typeIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.gray[100],
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  typeEmoji: {
    fontSize: 22,
  },
  cardInfo: {
    flex: 1,
  },
  errandName: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.gray[900],
    marginBottom: 2,
  },
  errandMeta: {
    fontSize: 13,
    color: colors.gray[500],
  },
  errandTime: {
    fontSize: 13,
    color: colors.primary[600],
    fontWeight: "500",
    marginTop: 2,
  },
  animalRow: {
    flexDirection: "row",
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.gray[100],
  },
  animalLabel: {
    fontSize: 13,
    color: colors.gray[500],
    marginRight: 4,
  },
  animalName: {
    fontSize: 13,
    color: colors.gray[700],
    fontWeight: "500",
  },
  shelterRow: {
    flexDirection: "row",
    marginTop: 4,
  },
  shelterLabel: {
    fontSize: 13,
    color: colors.gray[500],
    marginRight: 4,
  },
  shelterName: {
    fontSize: 13,
    color: colors.gray[700],
  },
  claimButton: {
    marginTop: 12,
  },
  statsCard: {
    marginBottom: 16,
  },
  statsTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.gray[900],
    marginBottom: 12,
  },
  statsGrid: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  statItem: {
    alignItems: "center",
  },
  statNumber: {
    fontSize: 24,
    fontWeight: "bold",
    color: colors.green[600],
  },
  statLabel: {
    fontSize: 12,
    color: colors.gray[500],
    marginTop: 4,
  },
  byTypeSection: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.gray[100],
  },
  byTypeTitle: {
    fontSize: 14,
    fontWeight: "500",
    color: colors.gray[700],
    marginBottom: 8,
  },
  byTypeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  typeBadge: {
    marginRight: 4,
    marginBottom: 4,
  },
});
