import { useCallback, useEffect, useRef, useState } from 'react';
import { Stack, useLocalSearchParams } from 'expo-router';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import FloatingCartBar from '@/components/FloatingCartBar';
import ProductCard from '@/components/ProductCard';
import { useCart } from '@/context/CartContext';
import type { Category } from '@/types/category';
import type { Product } from '@/types/product';
import { supabase } from '@/utils/supabase';

export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();
  const categoryId = Array.isArray(id) ? id[0] : id;

  const { totalItems } = useCart();

  const [category, setCategory] = useState<Category | undefined>();
  const [categoryProducts, setCategoryProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const requestIdRef = useRef(0);

  const loadCategoryAndProducts = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    setLoading(true);
    setError(null);
    setCategory(undefined);
    setCategoryProducts([]);

    if (!categoryId) {
      setLoading(false);
      return;
    }

    if (!supabase) {
      setError(
        'Supabase is not configured. Check EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_KEY in .env.local.'
      );
      setLoading(false);
      return;
    }

    const [categoryResult, productResult] = await Promise.all([
      supabase
        .from('categories')
        .select('id, name, image')
        .eq('id', categoryId)
        .maybeSingle(),
      supabase
        .from('products')
        .select('id, name, image, categoryID, quantity, price')
        .eq('categoryID', categoryId)
        .order('id', { ascending: true }),
    ]);

    if (requestId !== requestIdRef.current) return;

    if (categoryResult.error) {
      setError(`Category: ${categoryResult.error.message}`);
    } else if (productResult.error) {
      setError(`Products: ${productResult.error.message}`);
    } else {
      const row = categoryResult.data;
      setCategory(row ? { ...row, id: String(row.id) } : undefined);
      setCategoryProducts(
        (productResult.data ?? []).map((item) => ({
          id: String(item.id),
          name: item.name,
          image: item.image,
          category_id: String(item.categoryID),
          quantity: item.quantity,
          price: Number(item.price),
        }))
      );
    }

    setLoading(false);
  }, [categoryId]);

  useEffect(() => {
    loadCategoryAndProducts();

    return () => {
      requestIdRef.current += 1;
    };
  }, [loadCategoryAndProducts]);

  // Pad only the UI grid so an odd count doesn't stretch the last card.
  const gridItems: { key: string; product: Product | null }[] =
    categoryProducts.map((product) => ({
      key: `product-${product.id}`,
      product,
    }));

  if (gridItems.length % 2 !== 0) {
    gridItems.push({ key: 'empty-column', product: null });
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <Stack.Screen
        options={{
          title: category?.name ?? 'Category',
          headerShown: true,
        }}
      />

      <View style={styles.content}>
        {loading ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color="#18181B" />
            <Text style={styles.stateText}>Loading products...</Text>
          </View>
        ) : error ? (
          <View style={styles.centered}>
            <Text style={styles.errorText}>{error}</Text>
            <Pressable
              onPress={loadCategoryAndProducts}
              style={styles.retryButton}
            >
              <Text style={styles.retryText}>Retry</Text>
            </Pressable>
          </View>
        ) : category ? (
          <FlatList
            data={gridItems}
            keyExtractor={(item) => item.key}
            numColumns={2}
            columnWrapperStyle={styles.row}
            contentContainerStyle={[
              styles.listContent,
              totalItems > 0 && styles.listContentWithCart,
            ]}
            ListHeaderComponent={
              <View style={styles.header}>
                <Text style={styles.heading}>{category.name}</Text>
                <Text style={styles.description}>
                  {categoryProducts.length} products available
                </Text>
              </View>
            }
            renderItem={({ item }) => (
              <View style={styles.productWrapper}>
                {item.product && <ProductCard product={item.product} />}
              </View>
            )}
            ListEmptyComponent={
              <Text style={styles.stateText}>
                No products available in this category yet.
              </Text>
            }
          />
        ) : (
          <View style={styles.centered}>
            <Text style={styles.heading}>Category not found</Text>
            <Text style={styles.description}>
              No category exists with ID: {categoryId ?? 'unknown'}
            </Text>
          </View>
        )}

        <FloatingCartBar />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    flex: 1,
    position: 'relative',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 24,
  },
  listContentWithCart: {
    paddingBottom: 110,
  },
  header: {
    marginBottom: 20,
  },
  heading: {
    fontSize: 24,
    fontWeight: '700',
    color: '#18181B',
  },
  description: {
    marginTop: 6,
    fontSize: 14,
    color: '#6B7280',
  },
  row: {
    gap: 12,
    marginBottom: 12,
  },
  productWrapper: {
    flex: 1,
    minWidth: 0,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  stateText: {
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 12,
    fontSize: 15,
  },
  errorText: {
    color: '#DC2626',
    textAlign: 'center',
    marginBottom: 12,
    fontSize: 14,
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
});
