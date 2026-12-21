import React, { useCallback, useEffect, useRef, useState } from 'react';
import CategoryCard from '@/components/categoryCard';
import type { Category } from '@/types/category';
import { supabase } from '@/utils/supabase';

import {
  ActivityIndicator,
  View,
  Text as RNText,
  TextInput,
  StyleSheet,
  Pressable,
  Keyboard,
  ScrollView,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';


export default function HomeScreen() {
  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const isMountedRef = useRef(true);
  const router = useRouter();

  const fetchCategories = useCallback(async () => {
    if (!supabase) {
      setError('Supabase is not configured. Check EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_KEY in .env.local.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const { data, error: fetchError } = await supabase
      .from('categories')
      .select('id, name, image')
      .order('id', { ascending: true });

    if (!isMountedRef.current) return;

    if (fetchError) {
      setError(fetchError.message);
      setLoading(false);
      return;
    }

    setCategories(
      (data ?? []).map((item) => ({
        ...item,
        id: String(item.id),
      }))
    );
    setLoading(false);
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    fetchCategories();

    return () => {
      isMountedRef.current = false;
    };
  }, [fetchCategories]);

  const clearSearch = () => {
    setSearchQuery('');
  };

  const handleCategoryPress = (category: Category) => {
    router.push({
      pathname: '/category/[id]',
      params: { id: category.id },
    });
  };

  const handleProfilePress = async () => {
    if (!supabase) {
      router.push('/signup');
      return;
    }

    const { data, error: sessionError } = await supabase.auth.getSession();
    if (sessionError || !data.session) {
      router.push('/signup');
      return;
    }

    router.push('/profile');
  };

  return (
    <SafeAreaView style={styles.container}>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >


        <View style={styles.header}>
          <View style={styles.topRow}>
            <View style={styles.brandContainer}>
              <RNText style={styles.brand}>Fresh Mart</RNText>
              <RNText style={styles.deliveryTime}>Delivery in 10 mins</RNText>
            </View>

            <Pressable
              onPress={handleProfilePress}
              style={styles.profileIcon}
              accessibilityRole="button"
              accessibilityLabel="Profile or sign up"
              hitSlop={8}
            >
              <Ionicons name="person-outline" size={22} color="#18181B" />
            </Pressable>
          </View>

          <View style={styles.locationRow}>
            <RNText style={styles.locationIcon}>📍 Electronic City</RNText>
          </View>
        </View>

        <View style={styles.searchSection}>
          <View style={styles.searchContainer}>
            <RNText style={styles.searchIcon}>🔍</RNText>
            <TextInput
              style={styles.searchInput}
              placeholder='Search "milk", "bread", "eggs"...'
              placeholderTextColor="#9CA3AF"
              value={searchQuery}
              onChangeText={setSearchQuery}
              // returnKeyType="search"
              onSubmitEditing={() => Keyboard.dismiss()}
            />
            {searchQuery.length > 0 && (
              <Pressable onPress={clearSearch} style={styles.clearButton} hitSlop={8}>
                <RNText style={styles.clearText}>✕</RNText>
              </Pressable>
            )}
          </View>
        </View>

        <View style={styles.categorySection}>
          <RNText style={styles.sectionTitle}>Shop by Category</RNText>

          {loading ? (
            <ActivityIndicator size="large" color="#18181B" style={styles.stateContainer} />
          ) : error ? (
            <View style={styles.stateContainer}>
              <RNText style={styles.errorText}>{error}</RNText>
              <Pressable onPress={fetchCategories} style={styles.retryButton}>
                <RNText style={styles.retryText}>Retry</RNText>
              </Pressable>
            </View>
          ) : categories.length === 0 ? (
            <View style={styles.stateContainer}>
              <RNText style={styles.emptyText}>No categories found.</RNText>
            </View>
          ) : (
            <View style={styles.categoryGrid}>
              {categories.map((category) => (
                <View key={category.id} style={styles.categoryWrapper}>
                  <CategoryCard
                    category={category}
                    onPress={handleCategoryPress}
                  />
                </View>
              ))}
            </View>
          )}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },

  // DELIVERY HEADER
  header: {
    backgroundColor: '#FACC15',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
  },

  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  brandContainer: {
    flex: 1,
  },

  brand: {
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 1,
    color: '#18181B',
  },

  deliveryTime: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#18181B',
    marginTop: 4,
  },

  profileIcon: {
    width: 45,
    height: 45,
    borderRadius: 25,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },

  profileEmoji: {
    fontSize: 24,
  },

  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 18,
  },

  locationIcon: {
    fontSize: 22,
    marginRight: 8,
  },

  locationDetails: {
    flex: 1,
  },

  locationTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#18181B',
  },

  address: {
    fontSize: 13,
    color: '#3F3F46',
    marginTop: 2,
  },

  // SEARCH SECTION
  searchSection: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },

  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 52,
  },

  searchIcon: {
    fontSize: 19,
    marginRight: 10,
  },

  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#18181B',
    paddingVertical: 0,
  },

  clearButton: {
    padding: 8,
    marginLeft: 4,
  },

  clearText: {
    fontSize: 16,
    color: '#6B7280',
  },

  searchPreview: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 12,
  },

  // SCROLL VIEW
  scrollView: {
    flex: 1,
  },

  scrollContent: {
    paddingBottom: 30,
  },

  // CATEGORY SECTION
  categorySection: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },

  sectionTitle: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#18181B',
    marginBottom: 18,
  },

  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 16,
  },

  categoryWrapper: {
    width: '50%',
    paddingHorizontal: 6,
  },

  stateContainer: {
    paddingVertical: 32,
    alignItems: 'center',
  },

  errorText: {
    fontSize: 14,
    color: '#DC2626',
    textAlign: 'center',
    marginBottom: 12,
  },

  retryButton: {
    backgroundColor: '#FACC15',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },

  retryText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#18181B',
  },

  emptyText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
});