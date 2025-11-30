import React from 'react';
import { StyleSheet, FlatList, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useUser } from '@/hooks/useUser';
import { ThemedText, ThemedView, UserListItem } from '@/components';
import { useColorScheme } from '@/hooks/useColorScheme';

export default function LoginScreen() {
  const { users, login } = useUser();
  const router = useRouter();
  const colorScheme = useColorScheme();

  const handleUserSelect = async (userId: string) => {
    if (await login(userId)) {
      router.replace('/(tabs)');
    }
  };

  const cardStyle = {
    backgroundColor: colorScheme === 'dark' ? '#1E1E1E' : '#FFFFFF',
    shadowColor: colorScheme === 'dark' ? '#000' : '#888',
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="auto" />
      <ThemedView style={styles.container}>
        <View style={[styles.headerCard, cardStyle]}>
          <ThemedText type="title" style={styles.title}>Welcome back</ThemedText>
          <ThemedText style={styles.subtitle}>
            Select your profile to continue
          </ThemedText>
        </View>

        <FlatList
          data={users}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <UserListItem
              user={item}
              onSelect={() => handleUserSelect(item.id)}
            />
          )}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
        />
      </ThemedView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  headerCard: {
    marginTop: 20,
    marginBottom: 20,
    padding: 24,
    borderRadius: 24,
    alignItems: 'center',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  title: {
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#8F8F8F',
    textAlign: 'center',
  },
  listContainer: {
    paddingBottom: 20,
    gap: 12,
  },
}); 