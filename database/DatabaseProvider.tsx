import React, { useEffect, ReactNode } from 'react';
import { Text, View, ActivityIndicator, StyleSheet } from 'react-native';
import { useDatabaseStore } from '@/hooks/stores/useDatabaseStore';

export const useDatabaseStatus = () => {
  const { isInitialized, error } = useDatabaseStore();
  return { isInitialized, error };
};

interface DatabaseProviderProps {
  children: ReactNode;
}

export function DatabaseProvider({ children }: DatabaseProviderProps) {
  const { isInitialized, error, isLoading, initialize } = useDatabaseStore();

  useEffect(() => {
    initialize();
  }, []);

  if (isLoading && !isInitialized) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#0000ff" />
        <Text style={styles.text}>Initializing database...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Database Error:</Text>
        <Text style={styles.errorMessage}>{error.message}</Text>
      </View>
    );
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  text: {
    marginTop: 10,
    fontSize: 16,
  },
  errorText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'red',
    marginBottom: 10,
  },
  errorMessage: {
    fontSize: 14,
    color: 'red',
    textAlign: 'center',
  },
});
