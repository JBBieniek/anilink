import React, { useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Image,
  ScrollView,
  RefreshControl,
} from "react-native";
import { useLocalSearchParams, useRouter, Stack } from "expo-router";
import { useShelter } from "../../src/hooks/useShelters";
import { Card, CardBody, CardHeader } from "../../src/components/ui/Card";
import { StatusBadge } from "../../src/components/ui/Badge";
import { Button } from "../../src/components/ui/Button";
import { PageLoading } from "../../src/components/ui/Loading";
import { ErrorMessage, EmptyState } from "../../src/components/ui/Error";
import { colors, getSpeciesConfig } from "../../src/lib/constants";
import type { AnimalResponse } from "../../src/lib/api";

function AnimalCard({ animal }: { animal: AnimalResponse }) {
  const species = getSpeciesConfig(animal.species);

  return (
    <Card style={[styles.animalCard, { backgroundColor: species.cardBg }]}>
      <CardBody style={styles.animalCardBody}>
        {animal.imageUrl ? (
          <Image source={{ uri: animal.imageUrl }} style={styles.animalImage} />
        ) : (
          <View style={[styles.animalImagePlaceholder, { backgroundColor: species.accentBg }]}>
            <Text style={styles.animalEmoji}>{species.emoji}</Text>
          </View>
        )}
        <View style={styles.animalInfo}>
          <View style={styles.animalNameRow}>
            <Text style={styles.animalName}>{animal.name}</Text>
            <View style={[styles.speciesBadge, { backgroundColor: species.accentBg }]}>
              <Text style={[styles.speciesBadgeText, { color: species.text }]}>
                {species.emoji} {species.label}
              </Text>
            </View>
          </View>
          <Text style={styles.animalDetails}>
            {animal.breed || "Unknown breed"}
            {animal.age && ` · ${animal.age} years`}
          </Text>
        </View>
        <StatusBadge status={animal.status} />
      </CardBody>
    </Card>
  );
}

export default function ShelterDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState("");

  const { shelter, loading, error, refetch } = useShelter(id, {
    animalStatus: statusFilter || undefined,
  });

  if (loading && !shelter) {
    return <PageLoading message="Loading shelter..." />;
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={refetch} />;
  }

  if (!shelter) {
    return <ErrorMessage message="Shelter not found" />;
  }

  const statusOptions = [
    { value: "", label: "All" },
    { value: "available", label: "Available" },
    { value: "pending", label: "Pending" },
    { value: "adopted", label: "Adopted" },
    { value: "fostered", label: "Fostered" },
  ];

  return (
    <>
      <Stack.Screen options={{ headerTitle: shelter.name }} />
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={refetch} />
        }
      >
        {/* Shelter Info */}
        <Card style={styles.section}>
          <CardBody>
            <View style={styles.shelterHeader}>
              <View style={styles.shelterIcon}>
                <Text style={styles.shelterEmoji}>🏠</Text>
              </View>
              <View style={styles.shelterInfo}>
                <Text style={styles.shelterName}>{shelter.name}</Text>
                <Text style={styles.shelterAddress}>{shelter.address}</Text>
                <Text style={styles.shelterCity}>
                  {shelter.city}, {shelter.country}
                </Text>
              </View>
            </View>

            <View style={styles.contactInfo}>
              {shelter.email && (
                <View style={styles.contactRow}>
                  <Text style={styles.contactLabel}>Email</Text>
                  <Text style={styles.contactValue}>{shelter.email}</Text>
                </View>
              )}
              {shelter.phone && (
                <View style={styles.contactRow}>
                  <Text style={styles.contactLabel}>Phone</Text>
                  <Text style={styles.contactValue}>{shelter.phone}</Text>
                </View>
              )}
            </View>

            <View style={styles.statsRow}>
              <View style={styles.stat}>
                <Text style={styles.statNumber}>
                  {shelter._count?.animals || 0}
                </Text>
                <Text style={styles.statLabel}>Animals</Text>
              </View>
              <View style={styles.stat}>
                <Text style={styles.statNumber}>
                  {shelter._count?.volunteers || 0}
                </Text>
                <Text style={styles.statLabel}>Volunteers</Text>
              </View>
              <View style={styles.stat}>
                <Text style={styles.statNumber}>
                  {shelter._count?.offers || 0}
                </Text>
                <Text style={styles.statLabel}>Offers</Text>
              </View>
            </View>
          </CardBody>
        </Card>

        {/* Animals Section */}
        <View style={styles.animalsHeader}>
          <Text style={styles.sectionTitle}>Animals</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.filterScroll}
          >
            {statusOptions.map((option) => (
              <Button
                key={option.value}
                variant={statusFilter === option.value ? "primary" : "outline"}
                size="sm"
                onPress={() => setStatusFilter(option.value)}
                style={styles.filterButton}
              >
                {option.label}
              </Button>
            ))}
          </ScrollView>
        </View>

        {shelter.animals && shelter.animals.length > 0 ? (
          shelter.animals.map((animal) => (
            <AnimalCard key={animal.id} animal={animal} />
          ))
        ) : (
          <Card>
            <CardBody>
              <Text style={styles.emptyText}>
                No animals found matching the selected filter.
              </Text>
            </CardBody>
          </Card>
        )}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.gray[50],
  },
  content: {
    padding: 16,
  },
  section: {
    marginBottom: 16,
  },
  shelterHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  shelterIcon: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: colors.primary[100],
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  shelterEmoji: {
    fontSize: 28,
  },
  shelterInfo: {
    flex: 1,
  },
  shelterName: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.gray[900],
    marginBottom: 4,
  },
  shelterAddress: {
    fontSize: 14,
    color: colors.gray[600],
  },
  shelterCity: {
    fontSize: 14,
    color: colors.gray[500],
  },
  contactInfo: {
    marginBottom: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.gray[100],
  },
  contactRow: {
    flexDirection: "row",
    marginBottom: 8,
  },
  contactLabel: {
    width: 60,
    fontSize: 14,
    color: colors.gray[500],
  },
  contactValue: {
    flex: 1,
    fontSize: 14,
    color: colors.primary[600],
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.gray[100],
  },
  stat: {
    alignItems: "center",
  },
  statNumber: {
    fontSize: 24,
    fontWeight: "bold",
    color: colors.gray[900],
  },
  statLabel: {
    fontSize: 12,
    color: colors.gray[500],
    marginTop: 4,
  },
  animalsHeader: {
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.gray[900],
    marginBottom: 12,
  },
  filterScroll: {
    flexGrow: 0,
  },
  filterButton: {
    marginRight: 8,
  },
  animalCard: {
    marginBottom: 8,
  },
  animalCardBody: {
    flexDirection: "row",
    alignItems: "center",
  },
  animalImage: {
    width: 56,
    height: 56,
    borderRadius: 12,
    marginRight: 12,
  },
  animalImagePlaceholder: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: colors.gray[100],
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  animalEmoji: {
    fontSize: 28,
  },
  animalInfo: {
    flex: 1,
  },
  animalNameRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 2,
  },
  animalName: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.gray[900],
  },
  speciesBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  speciesBadgeText: {
    fontSize: 11,
    fontWeight: "500",
  },
  animalDetails: {
    fontSize: 13,
    color: colors.gray[500],
  },
  emptyText: {
    textAlign: "center",
    color: colors.gray[500],
    fontSize: 14,
  },
});
