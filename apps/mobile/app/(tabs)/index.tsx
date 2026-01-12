import React, { useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TextInput,
  RefreshControl,
  TouchableOpacity,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useShelters } from "../../src/hooks/useShelters";
import { Card, CardBody } from "../../src/components/ui/Card";
import { LocationAutocomplete } from "../../src/components/ui/LocationAutocomplete";
import { PageLoading } from "../../src/components/ui/Loading";
import { ErrorMessage, EmptyState } from "../../src/components/ui/Error";
import { colors } from "../../src/lib/constants";
import type { ShelterResponse, LocationResponse } from "../../src/lib/api";

function ShelterCard({
  shelter,
  onPress,
}: {
  shelter: ShelterResponse;
  onPress: () => void;
}) {
  return (
    <Card style={styles.card} onPress={onPress}>
      <CardBody>
        <View style={styles.cardHeader}>
          <View style={styles.shelterIcon}>
            <Text style={styles.shelterIconText}>🏠</Text>
          </View>
          <View style={styles.cardInfo}>
            <Text style={styles.shelterName}>{shelter.name}</Text>
            <Text style={styles.shelterLocation}>
              {shelter.city}, {shelter.country}
            </Text>
          </View>
        </View>
        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statNumber}>{shelter._count?.animals || 0}</Text>
            <Text style={styles.statLabel}>Animals</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statNumber}>
              {shelter._count?.volunteers || 0}
            </Text>
            <Text style={styles.statLabel}>Volunteers</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statNumber}>{shelter._count?.offers || 0}</Text>
            <Text style={styles.statLabel}>Offers</Text>
          </View>
        </View>
      </CardBody>
    </Card>
  );
}

export default function SheltersScreen() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState<LocationResponse | null>(null);
  const { shelters, loading, error, refetch } = useShelters({
    search,
    city: location?.city,
    country: location?.country,
  });

  // Show error with more details
  if (error) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.header}>
          <Text style={styles.title}>Shelters</Text>
        </View>
        <ErrorMessage message={`Error: ${error}`} onRetry={refetch} />
      </SafeAreaView>
    );
  }

  if (loading && shelters.length === 0) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.header}>
          <Text style={styles.title}>Shelters</Text>
          <Text style={{ color: colors.gray[500], fontSize: 12 }}>Loading from API...</Text>
        </View>
        <PageLoading message="Loading shelters..." />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.title}>Shelters</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search shelters..."
          placeholderTextColor={colors.gray[400]}
          value={search}
          onChangeText={setSearch}
        />
        <View style={styles.locationFilter}>
          <LocationAutocomplete
            value={location}
            onChange={setLocation}
            placeholder="Filter by location..."
          />
        </View>
      </View>

      {shelters.length === 0 ? (
        <EmptyState
          title="No Shelters Found"
          message={
            search
              ? "No shelters match your search. Try a different term."
              : "No shelters available yet."
          }
          icon="🏠"
        />
      ) : (
        <FlatList
          data={shelters}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ShelterCard
              shelter={item}
              onPress={() => router.push(`/shelter/${item.id}`)}
            />
          )}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={loading} onRefresh={refetch} />
          }
          showsVerticalScrollIndicator={false}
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
    marginBottom: 12,
  },
  searchInput: {
    backgroundColor: colors.gray[100],
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.gray[900],
  },
  locationFilter: {
    marginTop: 10,
  },
  list: {
    padding: 16,
  },
  card: {
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  shelterIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: colors.primary[100],
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  shelterIconText: {
    fontSize: 24,
  },
  cardInfo: {
    flex: 1,
  },
  shelterName: {
    fontSize: 17,
    fontWeight: "600",
    color: colors.gray[900],
    marginBottom: 2,
  },
  shelterLocation: {
    fontSize: 14,
    color: colors.gray[500],
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.gray[100],
  },
  stat: {
    alignItems: "center",
  },
  statNumber: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.gray[900],
  },
  statLabel: {
    fontSize: 12,
    color: colors.gray[500],
    marginTop: 2,
  },
});
