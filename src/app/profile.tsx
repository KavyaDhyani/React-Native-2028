import { useEffect, useState } from 'react';
import { Stack, useRouter } from 'expo-router';
import type { User } from '@supabase/supabase-js';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { supabase } from '@/utils/supabase';

export default function ProfileScreen() {
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      if (!supabase) {
        if (active) setLoading(false);
        return;
      }

      const { data, error } = await supabase.auth.getUser();

      if (!active) return;

      if (error) {
        console.error('Profile error:', error.message);
      } else {
        setUser(data.user);
      }

      setLoading(false);
    }

    void loadProfile();

    return () => {
      active = false;
    };
  }, []);

  const handleSignOut = async () => {
    if (!supabase) return;

    setSigningOut(true);

    const { error } = await supabase.auth.signOut();

    setSigningOut(false);

    if (error) {
      Alert.alert('Error', error.message);
      return;
    }

    router.replace('/signup');
  };

  const fullName =
    typeof user?.user_metadata?.full_name === 'string' &&
    user.user_metadata.full_name.trim()
      ? user.user_metadata.full_name.trim()
      : 'Fresh Mart Shopper';
  const email = user?.email ?? '';
  const initials = fullName
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <Stack.Screen
        options={{
          title: 'My Profile',
          headerShown: true,
        }}
      />

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#18181B" />
          <Text style={styles.stateText}>Loading profile...</Text>
        </View>
      ) : !user ? (
        <View style={styles.center}>
          <View style={styles.logoCircle}>
            <Ionicons name="person-outline" size={32} color="#18181B" />
          </View>
          <Text style={styles.emptyHeading}>Sign in to Fresh Mart</Text>
          <Text style={styles.emptyDescription}>
            Sign in or create an account to view your profile details.
          </Text>

          <Pressable
            style={styles.primaryButton}
            onPress={() => router.replace('/signup')}
            accessibilityRole="button"
          >
            <Text style={styles.primaryButtonText}>Sign In</Text>
          </Pressable>

          <Pressable
            style={styles.secondaryButton}
            onPress={() => router.replace('/')}
            accessibilityRole="button"
          >
            <Ionicons name="bag-handle-outline" size={18} color="#18181B" />
            <Text style={styles.secondaryButtonText}>Continue Shopping</Text>
          </Pressable>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.profileBanner}>
            <View style={styles.avatar}>
              <Text style={styles.initials}>{initials || 'FM'}</Text>
            </View>
            <Text style={styles.name}>{fullName}</Text>
            <Text style={styles.email}>{email}</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Account Information</Text>

            <View style={styles.infoRow}>
              <View style={styles.iconBadge}>
                <Ionicons name="person-outline" size={20} color="#18181B" />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.label}>Full Name</Text>
                <Text style={styles.value}>{fullName}</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <View style={styles.iconBadge}>
                <Ionicons name="mail-outline" size={20} color="#18181B" />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.label}>Email Address</Text>
                <Text style={styles.value}>{email}</Text>
              </View>
            </View>
          </View>

          <View style={styles.actions}>
            <Pressable
              style={styles.primaryButton}
              onPress={() => router.replace('/')}
              accessibilityRole="button"
            >
              <Ionicons name="bag-handle-outline" size={20} color="#FFFFFF" />
              <Text style={styles.primaryButtonText}>Continue Shopping</Text>
            </Pressable>

            <Pressable
              style={[
                styles.logoutButton,
                signingOut && styles.buttonDisabled,
              ]}
              onPress={handleSignOut}
              disabled={signingOut}
              accessibilityRole="button"
            >
              {signingOut ? (
                <ActivityIndicator color="#DC2626" />
              ) : (
                <>
                  <Ionicons name="log-out-outline" size={20} color="#DC2626" />
                  <Text style={styles.logoutText}>Sign Out</Text>
                </>
              )}
            </Pressable>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 32,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    gap: 14,
  },
  stateText: {
    fontSize: 15,
    color: '#6B7280',
  },
  logoCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#FACC15',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  emptyHeading: {
    fontSize: 22,
    fontWeight: '700',
    color: '#18181B',
  },
  emptyDescription: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 6,
  },
  profileBanner: {
    backgroundColor: '#FACC15',
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 20,
  },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  initials: {
    fontSize: 28,
    fontWeight: '800',
    color: '#18181B',
  },
  name: {
    fontSize: 21,
    fontWeight: '700',
    color: '#18181B',
  },
  email: {
    fontSize: 14,
    color: '#3F3F46',
    marginTop: 4,
  },
  section: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 16,
    padding: 18,
    gap: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#18181B',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  iconBadge: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoContent: {
    flex: 1,
  },
  label: {
    fontSize: 12,
    color: '#71717A',
  },
  value: {
    fontSize: 15,
    fontWeight: '600',
    color: '#18181B',
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
  },
  actions: {
    marginTop: 24,
    gap: 12,
  },
  primaryButton: {
    width: '100%',
    height: 52,
    borderRadius: 12,
    backgroundColor: '#16A34A',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 24,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 16,
  },
  secondaryButton: {
    width: '100%',
    height: 50,
    borderRadius: 12,
    backgroundColor: '#FACC15',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 24,
  },
  secondaryButtonText: {
    color: '#18181B',
    fontWeight: '700',
    fontSize: 15,
  },
  logoutButton: {
    width: '100%',
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FEE2E2',
    borderRadius: 12,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  logoutText: {
    color: '#DC2626',
    fontWeight: '700',
    fontSize: 15,
  },
});
