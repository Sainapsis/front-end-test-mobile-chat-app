// Libs
import React from 'react';
import {useRouter} from 'expo-router';
import {StyleSheet, SafeAreaView} from 'react-native';

// Hooks
import {useUsersServer} from '@/features/users/hooks/useUsersServer';

// Components
import ThemedView from '@/components/ThemedView';
import ThemedText from '@/components/ThemedText';
import CustomStatusBar from '@/components/CustomStatusBar';
import UserList from '@/features/users/components/UserList';

export default function LoginScreen() {
  const {onLogin} = useUsersServer();
  const router = useRouter();

  const handleUserSelect = async (userId: string) => {
    if (await onLogin(userId)) router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <CustomStatusBar />
      <ThemedView style={styles.container}>
        <ThemedView style={styles.header}>
          <ThemedText type="title">Welcome to Chat App</ThemedText>
          <ThemedText style={styles.subtitle}>Select a user to continue</ThemedText>
        </ThemedView>
        <UserList onSelectUser={handleUserSelect} />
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
    paddingTop: 20,
  },
  header: {
    alignItems: 'center',
    padding: 20,
    marginBottom: 20,
  },
  subtitle: {
    marginTop: 10,
    fontSize: 16,
    color: '#8F8F8F',
  },
});
