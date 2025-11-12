import React, { useEffect, memo, useCallback, useRef } from "react";
import {
  View,
  TextInput,
  StyleSheet,
  Pressable,
  useColorScheme,
} from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
} from "react-native-reanimated";
import { IconSymbol } from "./ui/IconSymbol";

interface AnimatedSearchBarProps {
  isSearching: boolean;
  onSearchQueryChange: (query: string) => void;
  onToggleSearch: () => void;
}

export const AnimatedSearchBar = memo(function AnimatedSearchBar({
  isSearching,
  onSearchQueryChange,
  onToggleSearch,
}: AnimatedSearchBarProps) {
  const ref = useRef<TextInput>(null);
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const searchWidth = useSharedValue(0);
  const searchOpacity = useSharedValue(0);

  useEffect(() => {
    if (isSearching) {
      searchWidth.value = withSpring(1, {
        damping: 15,
        stiffness: 150,
      });
      searchOpacity.value = withTiming(1, { duration: 200 });
    } else {
      searchWidth.value = withTiming(0, { duration: 200 });
      searchOpacity.value = withTiming(0, { duration: 150 });
    }
  }, [isSearching]);

  const animatedContainerStyle = useAnimatedStyle(() => ({
    flex: searchWidth.value,
    opacity: searchOpacity.value,
  }));

  const handleClose = useCallback(() => {
    onToggleSearch();
    ref.current?.clear();
  }, [onToggleSearch]);

  return (
    <View style={styles.container}>
      {!isSearching && (
        <Pressable onPress={onToggleSearch} style={styles.searchButton}>
          <IconSymbol name="magnifyingglass" size={24} color="#007AFF" />
        </Pressable>
      )}

      {isSearching && (
        <Animated.View
          style={[
            styles.searchContainer,
            {
              backgroundColor: isDark ? "#2A2C33" : "#F0F0F0",
            },
            animatedContainerStyle,
          ]}
        >
          <IconSymbol
            name="magnifyingglass"
            size={20}
            color={isDark ? "#8F8F8F" : "#666"}
            style={styles.searchIcon}
          />
          <TextInput
            ref={ref}
            style={[
              styles.searchInput,
              {
                color: isDark ? "#FFF" : "#000",
              },
            ]}
            autoFocus
            returnKeyType="search"
            placeholder="Search messages..."
            onChangeText={onSearchQueryChange}
            placeholderTextColor={isDark ? "#666" : "#999"}
          />

          <Pressable onPress={handleClose} style={styles.closeButton}>
            <IconSymbol name="xmark" size={20} color="#007AFF" />
          </Pressable>
        </Animated.View>
      )}
    </View>
  );
});

AnimatedSearchBar.displayName = "AnimatedSearchBar";

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  searchButton: {
    padding: 8,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 36,
    marginRight: 8,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    padding: 0,
  },
  clearButton: {
    padding: 4,
    marginRight: 4,
  },
  closeButton: {
    padding: 4,
  },
});
