import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../lib/constants";
import { useLocationSearch } from "../../hooks/useLocations";
import { LocationResponse } from "../../lib/api";

interface LocationAutocompleteProps {
  value: LocationResponse | null;
  onChange: (location: LocationResponse | null) => void;
  placeholder?: string;
}

export function LocationAutocomplete({
  value,
  onChange,
  placeholder = "Filter by location...",
}: LocationAutocompleteProps) {
  const [modalVisible, setModalVisible] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const { locations, loading, search, clear } = useLocationSearch();

  const handleOpen = useCallback(() => {
    setInputValue(value?.displayName || "");
    setModalVisible(true);
  }, [value]);

  const handleClose = useCallback(() => {
    setModalVisible(false);
    setInputValue("");
    clear();
  }, [clear]);

  const handleInputChange = useCallback(
    (text: string) => {
      setInputValue(text);
      search(text);
    },
    [search]
  );

  const handleSelect = useCallback(
    (location: LocationResponse) => {
      onChange(location);
      handleClose();
    },
    [onChange, handleClose]
  );

  const handleClear = useCallback(() => {
    onChange(null);
  }, [onChange]);

  const renderLocationItem = useCallback(
    ({ item }: { item: LocationResponse }) => (
      <TouchableOpacity
        style={styles.locationItem}
        onPress={() => handleSelect(item)}
        activeOpacity={0.7}
      >
        <View style={styles.locationInfo}>
          <Text style={styles.locationName}>{item.displayName}</Text>
          <Text style={styles.shelterCount}>
            {item.shelterCount} shelter{item.shelterCount !== 1 ? "s" : ""}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.gray[400]} />
      </TouchableOpacity>
    ),
    [handleSelect]
  );

  return (
    <>
      <TouchableOpacity
        style={styles.trigger}
        onPress={handleOpen}
        activeOpacity={0.7}
      >
        <Ionicons
          name="location-outline"
          size={18}
          color={colors.gray[400]}
          style={styles.triggerIcon}
        />
        <Text
          style={[styles.triggerText, !value && styles.triggerPlaceholder]}
          numberOfLines={1}
        >
          {value?.displayName || placeholder}
        </Text>
        {value ? (
          <TouchableOpacity
            onPress={handleClear}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="close-circle" size={18} color={colors.gray[400]} />
          </TouchableOpacity>
        ) : (
          <Ionicons name="chevron-down" size={18} color={colors.gray[400]} />
        )}
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={handleClose}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.modalContainer}
        >
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Select Location</Text>
            <TouchableOpacity onPress={handleClose}>
              <Ionicons name="close" size={24} color={colors.gray[600]} />
            </TouchableOpacity>
          </View>

          <View style={styles.searchContainer}>
            <Ionicons
              name="search"
              size={18}
              color={colors.gray[400]}
              style={styles.searchIcon}
            />
            <TextInput
              style={styles.searchInput}
              value={inputValue}
              onChangeText={handleInputChange}
              placeholder="Search cities..."
              placeholderTextColor={colors.gray[400]}
              autoFocus
              autoCapitalize="none"
              autoCorrect={false}
            />
            {inputValue.length > 0 && (
              <TouchableOpacity
                onPress={() => {
                  setInputValue("");
                  clear();
                }}
              >
                <Ionicons
                  name="close-circle"
                  size={18}
                  color={colors.gray[400]}
                />
              </TouchableOpacity>
            )}
          </View>

          {loading && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator color={colors.primary[600]} />
              <Text style={styles.loadingText}>Searching...</Text>
            </View>
          )}

          {!loading && locations.length === 0 && inputValue.length > 0 && (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                No locations found for "{inputValue}"
              </Text>
            </View>
          )}

          {!loading && locations.length > 0 && (
            <FlatList
              data={locations}
              renderItem={renderLocationItem}
              keyExtractor={(item) => `${item.city}-${item.country}`}
              style={styles.locationList}
              keyboardShouldPersistTaps="handled"
            />
          )}

          {value && (
            <TouchableOpacity
              style={styles.clearButton}
              onPress={() => {
                onChange(null);
                handleClose();
              }}
            >
              <Text style={styles.clearButtonText}>Clear Location Filter</Text>
            </TouchableOpacity>
          )}
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: colors.gray[300],
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  triggerIcon: {
    marginRight: 8,
  },
  triggerText: {
    flex: 1,
    fontSize: 15,
    color: colors.gray[700],
  },
  triggerPlaceholder: {
    color: colors.gray[400],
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
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    margin: 16,
    paddingHorizontal: 12,
    backgroundColor: colors.gray[100],
    borderRadius: 8,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.gray[900],
  },
  loadingContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 20,
    gap: 8,
  },
  loadingText: {
    color: colors.gray[500],
    fontSize: 14,
  },
  emptyContainer: {
    padding: 20,
    alignItems: "center",
  },
  emptyText: {
    color: colors.gray[500],
    fontSize: 14,
  },
  locationList: {
    flex: 1,
  },
  locationItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[100],
  },
  locationInfo: {
    flex: 1,
  },
  locationName: {
    fontSize: 15,
    color: colors.gray[900],
    marginBottom: 2,
  },
  shelterCount: {
    fontSize: 13,
    color: colors.gray[500],
  },
  clearButton: {
    margin: 16,
    padding: 14,
    backgroundColor: colors.gray[100],
    borderRadius: 8,
    alignItems: "center",
  },
  clearButtonText: {
    color: colors.gray[600],
    fontSize: 15,
    fontWeight: "500",
  },
});

export default LocationAutocomplete;
