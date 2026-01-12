import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useCurrentVolunteer } from "../../src/context/VolunteerContext";
import { useUpdateVolunteer } from "../../src/hooks/useVolunteer";
import { Card, CardBody, CardHeader } from "../../src/components/ui/Card";
import { Button } from "../../src/components/ui/Button";
import { PageLoading } from "../../src/components/ui/Loading";
import { ErrorMessage } from "../../src/components/ui/Error";
import { colors, daysOfWeek, dayLabels } from "../../src/lib/constants";

const availableSkills = [
  "dog_walking",
  "cat_care",
  "dog_care",
  "feeding",
  "cleaning",
  "grooming",
  "socialization",
  "transport",
  "admin",
  "events",
  "foster_care",
];

interface TimeSlot {
  start: string;
  end: string;
}

type Availability = Record<string, TimeSlot[]>;

export default function ProfileEditScreen() {
  const router = useRouter();
  const { volunteer, loading, error, refetch } = useCurrentVolunteer();
  const { updateVolunteer, loading: saving, error: saveError } = useUpdateVolunteer();

  const [skills, setSkills] = useState<string[]>([]);
  const [availability, setAvailability] = useState<Availability>({});
  const [emergencyContact, setEmergencyContact] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (volunteer) {
      setSkills(volunteer.skills || []);
      setAvailability(volunteer.availability || {});
      setEmergencyContact(volunteer.emergencyContact || "");
      setNotes(volunteer.notes || "");
    }
  }, [volunteer]);

  const toggleSkill = (skill: string) => {
    setSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const addTimeSlot = (day: string) => {
    setAvailability((prev) => ({
      ...prev,
      [day]: [...(prev[day] || []), { start: "09:00", end: "17:00" }],
    }));
  };

  const removeTimeSlot = (day: string, index: number) => {
    setAvailability((prev) => ({
      ...prev,
      [day]: prev[day]?.filter((_, i) => i !== index) || [],
    }));
  };

  const updateTimeSlot = (
    day: string,
    index: number,
    field: "start" | "end",
    value: string
  ) => {
    setAvailability((prev) => ({
      ...prev,
      [day]:
        prev[day]?.map((slot, i) =>
          i === index ? { ...slot, [field]: value } : slot
        ) || [],
    }));
  };

  const handleSave = async () => {
    if (!volunteer) return;

    // Clean up availability - remove days with no slots
    const cleanAvailability: Availability = {};
    for (const [day, slots] of Object.entries(availability)) {
      if (slots && slots.length > 0) {
        cleanAvailability[day] = slots;
      }
    }

    const result = await updateVolunteer(volunteer.id, {
      skills,
      availability: cleanAvailability,
      emergencyContact: emergencyContact || undefined,
      notes: notes || undefined,
    });

    if (result) {
      Alert.alert("Success", "Profile updated successfully", [
        {
          text: "OK",
          onPress: () => {
            refetch();
            router.back();
          },
        },
      ]);
    } else if (saveError) {
      Alert.alert("Error", saveError);
    }
  };

  if (loading && !volunteer) {
    return (
      <SafeAreaView style={styles.container}>
        <PageLoading message="Loading profile..." />
      </SafeAreaView>
    );
  }

  if (error && !volunteer) {
    return (
      <SafeAreaView style={styles.container}>
        <ErrorMessage message={error} onRetry={refetch} />
      </SafeAreaView>
    );
  }

  if (!volunteer) {
    return (
      <SafeAreaView style={styles.container}>
        <ErrorMessage message="No volunteer profile found" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
      >
        {/* About Me */}
        <Card style={styles.section}>
          <CardHeader>
            <Text style={styles.sectionTitle}>About Me</Text>
          </CardHeader>
          <CardBody>
            <TextInput
              style={styles.textArea}
              multiline
              numberOfLines={4}
              placeholder="Tell shelters about yourself..."
              placeholderTextColor={colors.gray[400]}
              value={notes}
              onChangeText={setNotes}
              textAlignVertical="top"
            />
          </CardBody>
        </Card>

        {/* Skills */}
        <Card style={styles.section}>
          <CardHeader>
            <Text style={styles.sectionTitle}>Skills</Text>
          </CardHeader>
          <CardBody>
            <View style={styles.skillsGrid}>
              {availableSkills.map((skill) => (
                <TouchableOpacity
                  key={skill}
                  style={[
                    styles.skillChip,
                    skills.includes(skill) && styles.skillChipActive,
                  ]}
                  onPress={() => toggleSkill(skill)}
                >
                  <Text
                    style={[
                      styles.skillChipText,
                      skills.includes(skill) && styles.skillChipTextActive,
                    ]}
                  >
                    {skill.replace(/_/g, " ")}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </CardBody>
        </Card>

        {/* Availability */}
        <Card style={styles.section}>
          <CardHeader>
            <Text style={styles.sectionTitle}>Weekly Availability</Text>
          </CardHeader>
          <CardBody>
            {daysOfWeek.map((day) => (
              <View key={day} style={styles.daySection}>
                <View style={styles.dayHeader}>
                  <Text style={styles.dayLabel}>{dayLabels[day]}</Text>
                  <TouchableOpacity
                    onPress={() => addTimeSlot(day)}
                    style={styles.addButton}
                  >
                    <Text style={styles.addButtonText}>+ Add</Text>
                  </TouchableOpacity>
                </View>
                {(availability[day] || []).map((slot, index) => (
                  <View key={index} style={styles.slotRow}>
                    <TextInput
                      style={styles.timeInput}
                      placeholder="09:00"
                      placeholderTextColor={colors.gray[400]}
                      value={slot.start}
                      onChangeText={(v) => updateTimeSlot(day, index, "start", v)}
                    />
                    <Text style={styles.toText}>to</Text>
                    <TextInput
                      style={styles.timeInput}
                      placeholder="17:00"
                      placeholderTextColor={colors.gray[400]}
                      value={slot.end}
                      onChangeText={(v) => updateTimeSlot(day, index, "end", v)}
                    />
                    <TouchableOpacity
                      onPress={() => removeTimeSlot(day, index)}
                      style={styles.removeButton}
                    >
                      <Text style={styles.removeButtonText}>×</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            ))}
          </CardBody>
        </Card>

        {/* Emergency Contact */}
        <Card style={styles.section}>
          <CardHeader>
            <Text style={styles.sectionTitle}>Emergency Contact</Text>
          </CardHeader>
          <CardBody>
            <TextInput
              style={styles.input}
              placeholder="Name and phone number"
              placeholderTextColor={colors.gray[400]}
              value={emergencyContact}
              onChangeText={setEmergencyContact}
            />
          </CardBody>
        </Card>

        {/* Save Button */}
        <Button
          variant="primary"
          size="lg"
          onPress={handleSave}
          loading={saving}
          style={styles.saveButton}
        >
          Save Changes
        </Button>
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
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.gray[900],
  },
  input: {
    backgroundColor: colors.gray[50],
    borderWidth: 1,
    borderColor: colors.gray[200],
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: colors.gray[900],
  },
  textArea: {
    backgroundColor: colors.gray[50],
    borderWidth: 1,
    borderColor: colors.gray[200],
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: colors.gray[900],
    minHeight: 100,
  },
  skillsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  skillChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.gray[100],
    borderWidth: 1,
    borderColor: colors.gray[200],
  },
  skillChipActive: {
    backgroundColor: colors.primary[100],
    borderColor: colors.primary[500],
  },
  skillChipText: {
    fontSize: 13,
    fontWeight: "500",
    color: colors.gray[600],
    textTransform: "capitalize",
  },
  skillChipTextActive: {
    color: colors.primary[700],
  },
  daySection: {
    marginBottom: 16,
  },
  dayHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  dayLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.gray[700],
  },
  addButton: {
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  addButtonText: {
    fontSize: 14,
    color: colors.primary[600],
    fontWeight: "500",
  },
  slotRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  timeInput: {
    flex: 1,
    backgroundColor: colors.gray[50],
    borderWidth: 1,
    borderColor: colors.gray[200],
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.gray[900],
    textAlign: "center",
  },
  toText: {
    marginHorizontal: 12,
    fontSize: 14,
    color: colors.gray[500],
  },
  removeButton: {
    marginLeft: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.red[50],
    alignItems: "center",
    justifyContent: "center",
  },
  removeButtonText: {
    fontSize: 20,
    color: colors.red[600],
    fontWeight: "bold",
    lineHeight: 22,
  },
  saveButton: {
    marginTop: 8,
    marginBottom: 32,
  },
});
