import React from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useCurrentVolunteer } from "../../src/context/VolunteerContext";
import { VolunteerSwitcher } from "../../src/components/VolunteerSwitcher";
import { Card, CardBody, CardHeader } from "../../src/components/ui/Card";
import { StatusBadge, Badge } from "../../src/components/ui/Badge";
import { Button } from "../../src/components/ui/Button";
import { PageLoading } from "../../src/components/ui/Loading";
import { ErrorMessage } from "../../src/components/ui/Error";
import { colors, dayLabels, daysOfWeek } from "../../src/lib/constants";

function StarRating({ rating }: { rating: number }) {
  return (
    <View style={styles.starRow}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Text
          key={star}
          style={[styles.star, star <= rating && styles.starFilled]}
        >
          ★
        </Text>
      ))}
    </View>
  );
}

export default function ProfileScreen() {
  const router = useRouter();
  const { volunteer, loading, error, refetch } = useCurrentVolunteer();

  if (loading && !volunteer) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <PageLoading message="Loading profile..." />
      </SafeAreaView>
    );
  }

  if (error && !volunteer) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <ErrorMessage message={error} onRetry={refetch} />
      </SafeAreaView>
    );
  }

  if (!volunteer) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <ErrorMessage message="No volunteer profile found" />
      </SafeAreaView>
    );
  }

  const hasAvailability =
    volunteer.availability &&
    Object.values(volunteer.availability).some(
      (slots) => slots && slots.length > 0
    );

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={refetch} />
        }
      >
        <View style={styles.header}>
          <Text style={styles.title}>Profile</Text>
          <Button
            variant="outline"
            size="sm"
            onPress={() => router.push("/profile/edit")}
          >
            Edit
          </Button>
        </View>

        {/* Volunteer Switcher for Testing */}
        <VolunteerSwitcher />

        {/* User Info */}
        <Card style={styles.section}>
          <CardBody>
            <View style={styles.userHeader}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {volunteer.user?.name?.charAt(0) || "V"}
                </Text>
              </View>
              <View style={styles.userInfo}>
                <Text style={styles.userName}>{volunteer.user?.name}</Text>
                <Text style={styles.userEmail}>{volunteer.user?.email}</Text>
                <View style={styles.statusRow}>
                  <StatusBadge status={volunteer.status} />
                  {volunteer.grade && volunteer.grade > 0 && (
                    <StarRating rating={volunteer.grade} />
                  )}
                </View>
              </View>
            </View>

            {volunteer.shelter && (
              <View style={styles.shelterInfo}>
                <Text style={styles.infoLabel}>Shelter</Text>
                <Text style={styles.infoValue}>{volunteer.shelter.name}</Text>
                <Text style={styles.infoSubvalue}>
                  {volunteer.shelter.city}, {volunteer.shelter.country}
                </Text>
              </View>
            )}
          </CardBody>
        </Card>

        {/* About Me */}
        {volunteer.notes && (
          <Card style={styles.section}>
            <CardHeader>
              <Text style={styles.sectionTitle}>About Me</Text>
            </CardHeader>
            <CardBody>
              <Text style={styles.notesText}>{volunteer.notes}</Text>
            </CardBody>
          </Card>
        )}

        {/* Skills */}
        <Card style={styles.section}>
          <CardHeader>
            <Text style={styles.sectionTitle}>Skills</Text>
          </CardHeader>
          <CardBody>
            {volunteer.skills && volunteer.skills.length > 0 ? (
              <View style={styles.skillsRow}>
                {volunteer.skills.map((skill) => (
                  <Badge key={skill} variant="primary" style={styles.skillBadge}>
                    {skill.replace(/_/g, " ")}
                  </Badge>
                ))}
              </View>
            ) : (
              <Text style={styles.emptyText}>No skills added yet</Text>
            )}
          </CardBody>
        </Card>

        {/* Availability */}
        <Card style={styles.section}>
          <CardHeader>
            <Text style={styles.sectionTitle}>Availability</Text>
          </CardHeader>
          <CardBody>
            {hasAvailability ? (
              <View style={styles.availabilityGrid}>
                {daysOfWeek.map((day) => {
                  const slots = volunteer.availability?.[day] || [];
                  return (
                    <View key={day} style={styles.dayRow}>
                      <Text style={styles.dayLabel}>{dayLabels[day]}</Text>
                      <View style={styles.slotsContainer}>
                        {slots.length > 0 ? (
                          slots.map((slot, idx) => (
                            <Text key={idx} style={styles.slotText}>
                              {slot.start} - {slot.end}
                            </Text>
                          ))
                        ) : (
                          <Text style={styles.noSlotText}>-</Text>
                        )}
                      </View>
                    </View>
                  );
                })}
              </View>
            ) : (
              <Text style={styles.emptyText}>No availability set</Text>
            )}
          </CardBody>
        </Card>

        {/* Emergency Contact */}
        <Card style={styles.section}>
          <CardHeader>
            <Text style={styles.sectionTitle}>Emergency Contact</Text>
          </CardHeader>
          <CardBody>
            {volunteer.emergencyContact ? (
              <Text style={styles.contactText}>{volunteer.emergencyContact}</Text>
            ) : (
              <Text style={styles.emptyText}>No emergency contact set</Text>
            )}
          </CardBody>
        </Card>

        {/* Stats */}
        <Card style={styles.section}>
          <CardHeader>
            <Text style={styles.sectionTitle}>Statistics</Text>
          </CardHeader>
          <CardBody>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>
                  {volunteer._count?.errands || 0}
                </Text>
                <Text style={styles.statLabel}>Errands</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>
                  {volunteer._count?.activities || 0}
                </Text>
                <Text style={styles.statLabel}>Activities</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>
                  {volunteer.totalHoursVolunteered
                    ? `${Math.round(volunteer.totalHoursVolunteered)}h`
                    : "0h"}
                </Text>
                <Text style={styles.statLabel}>Hours</Text>
              </View>
            </View>
          </CardBody>
        </Card>

        {/* My Animals Link */}
        <Card style={styles.section}>
          <CardBody>
            <Button
              variant="outline"
              onPress={() => router.push("/animals")}
              style={styles.myAnimalsButton}
            >
              🐾 View My Animals & Activity History
            </Button>
          </CardBody>
        </Card>
      </ScrollView>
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
  content: {
    padding: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: colors.gray[900],
  },
  section: {
    marginBottom: 16,
  },
  userHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primary[600],
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  avatarText: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#fff",
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.gray[900],
  },
  userEmail: {
    fontSize: 14,
    color: colors.gray[500],
    marginBottom: 8,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  starRow: {
    flexDirection: "row",
  },
  star: {
    fontSize: 16,
    color: colors.gray[300],
    marginRight: 2,
  },
  starFilled: {
    color: colors.yellow[500],
  },
  shelterInfo: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.gray[100],
  },
  infoLabel: {
    fontSize: 12,
    color: colors.gray[500],
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 15,
    fontWeight: "500",
    color: colors.gray[900],
  },
  infoSubvalue: {
    fontSize: 13,
    color: colors.gray[500],
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.gray[900],
  },
  notesText: {
    fontSize: 15,
    color: colors.gray[700],
    lineHeight: 22,
  },
  skillsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  skillBadge: {
    marginRight: 4,
    marginBottom: 4,
  },
  emptyText: {
    fontSize: 14,
    color: colors.gray[400],
    fontStyle: "italic",
  },
  availabilityGrid: {
    gap: 8,
  },
  dayRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 4,
  },
  dayLabel: {
    width: 40,
    fontSize: 14,
    fontWeight: "500",
    color: colors.gray[700],
  },
  slotsContainer: {
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  slotText: {
    fontSize: 13,
    color: colors.primary[600],
    backgroundColor: colors.primary[50],
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  noSlotText: {
    fontSize: 13,
    color: colors.gray[400],
  },
  contactText: {
    fontSize: 15,
    color: colors.gray[700],
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  statItem: {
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
  myAnimalsButton: {
    marginTop: 0,
  },
});
