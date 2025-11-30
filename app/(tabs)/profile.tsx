import React, { useRef, useEffect } from 'react';
import {
  StyleSheet,
  Pressable,
  SafeAreaView,
  ScrollView,
  View,
  Animated,
  Alert
} from 'react-native';
import { useUser } from '@/hooks/useUser';
import { Avatar, ThemedText, ThemedView, IconSymbol } from '@/components';
import { useColorScheme } from '@/hooks/useColorScheme';

export default function ProfileScreen() {
  const { currentUser, logout } = useUser();
  const colorScheme = useColorScheme();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleLogout = () => {
    Alert.alert(
      "Cerrar sesión",
      "¿Estás seguro de que quieres cerrar sesión?",
      [
        {
          text: "Cancelar",
          style: "cancel"
        },
        {
          text: "Cerrar sesión",
          onPress: () => logout(),
          style: "destructive"
        }
      ]
    );
  };

  if (!currentUser) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <ThemedText>Loading user profile...</ThemedText>
      </ThemedView>
    );
  }

  const InfoItem = ({ label, value }: { label: string; value: string }) => (
    <View style={[styles.infoItem, { borderBottomColor: colorScheme === 'dark' ? '#333' : '#f0f0f0' }]}>
      <ThemedText style={styles.infoLabel}>{label}</ThemedText>
      <ThemedText style={styles.infoValue}>{value}</ThemedText>
    </View>
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return '#34C759';
      case 'away': return '#FF9500';
      case 'offline': return '#8E8E93';
      default: return '#34C759';
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ThemedView style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

          <Animated.View style={[styles.card, {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
            backgroundColor: colorScheme === 'dark' ? '#1E1E1E' : '#FFFFFF',
            shadowColor: colorScheme === 'dark' ? '#000' : '#888',
          }]}>
            <View style={styles.avatarContainer}>
              <Avatar user={currentUser} size={120} />
            </View>

            <View style={styles.statusContainer}>
              <View style={[styles.statusDot, { backgroundColor: getStatusColor(currentUser.status) }]} />
              <ThemedText style={styles.userStatus}>
                {currentUser.status ? currentUser.status.charAt(0).toUpperCase() + currentUser.status.slice(1) : 'Available'}
              </ThemedText>
            </View>
          </Animated.View>

          <Animated.View style={[styles.card, {
            opacity: fadeAnim,
            backgroundColor: colorScheme === 'dark' ? '#1E1E1E' : '#FFFFFF',
            paddingVertical: 10,
          }]}>
            <View style={styles.cardHeader}>
              <ThemedText type="subtitle">Información Personal</ThemedText>
            </View>

            <View style={styles.infoList}>
              <InfoItem
                label="ID de Usuario"
                value={currentUser.id}
              />
              <InfoItem
                label="Nombre Completo"
                value={currentUser.name}
              />
            </View>
          </Animated.View>

          <Animated.View style={[styles.actionContainer, { opacity: fadeAnim }]}>
            <Pressable
              style={({ pressed }) => [
                styles.logoutButton,
                pressed && { opacity: 0.8, transform: [{ scale: 0.98 }] }
              ]}
              onPress={handleLogout}
              accessibilityRole="button"
              accessibilityLabel="Cerrar sesión"
              accessibilityHint="Cierra tu sesión actual en la aplicación"
            >
              <IconSymbol name="arrow.right.square" size={20} color="#FF3B30" />
              <ThemedText style={styles.logoutText}>Cerrar Sesión</ThemedText>
            </Pressable>
          </Animated.View>

        </ScrollView>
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
  },
  scrollContent: {
    padding: 20,
    paddingTop: 20,
    gap: 20,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    borderRadius: 20,
    padding: 24,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  avatarContainer: {
    alignSelf: 'center',
    marginBottom: 16,
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(142, 142, 147, 0.12)',
    alignSelf: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  userStatus: {
    fontSize: 14,
    color: '#8E8E93',
    fontWeight: '500',
  },
  cardHeader: {
    marginBottom: 8,
    paddingBottom: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(142, 142, 147, 0.2)',
  },
  infoList: {
    gap: 4,
  },
  infoItem: {
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 15,
    color: '#8E8E93',
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '500',
  },
  actionContainer: {
    marginTop: 10,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 59, 48, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 59, 48, 0.2)',
  },
  logoutText: {
    color: '#FF3B30',
    fontWeight: '600',
    fontSize: 17,
    marginLeft: 10,
  },
});
