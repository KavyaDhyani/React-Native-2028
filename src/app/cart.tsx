import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';
import { FunctionsHttpError } from '@supabase/supabase-js';

import { useCart } from '@/context/CartContext';
import { supabase } from '@/utils/supabase';

export default function CartScreen() {
  const router = useRouter();
  const {
    cartItems,
    totalItems,
    totalAmount,
    addToCart,
    decrementQuantity,
  } = useCart();

  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentMessage, setPaymentMessage] = useState('');
  const paymentLock = useRef(false);

  const handlePayment = async () => {
    if (paymentLock.current || cartItems.length === 0) return;

    if (!supabase) {
      Alert.alert('Error', 'Supabase is not configured.');
      return;
    }

    paymentLock.current = true;
    setPaymentLoading(true);
    setPaymentMessage('');

    try {
      // 1. Check if the user is authenticated.
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) throw sessionError;

      if (!session) {
        Alert.alert('Sign in required', 'Please sign in to continue.');
        router.push('/signup');
        return;
      }

      // 2. Send cart product IDs and quantities so the Edge Function computes the total price.
      const items = cartItems.map((item) => ({
        productId: item.product.id,
        quantity: item.count,
      }));

      const { data, error } = await supabase.functions.invoke(
        'create-cart-payment-link',
        {
          body: { items },
          headers: {
            Authorization: `Bearer ${session.access_token}`,
          },
        }
      );

      // 3. Read the actual backend error if the request failed.
      if (error instanceof FunctionsHttpError) {
        const rawBody = await error.context.text().catch(() => '');
        let details: { error?: string; message?: string } | null = null;
        try {
          details = rawBody ? JSON.parse(rawBody) : null;
        } catch {
          details = null;
        }
        throw new Error(
          typeof details?.error === 'string'
            ? details.error
            : typeof details?.message === 'string'
              ? details.message
              : rawBody || `${error.message} (HTTP ${error.context.status})`
        );
      }

      if (error) throw error;

      const rawPaymentUrl =
        typeof data?.paymentUrl === 'string'
          ? data.paymentUrl
          : typeof data?.payment_link?.short_url === 'string'
            ? data.payment_link.short_url
            : null;

      if (!data?.success || !rawPaymentUrl) {
        throw new Error('Unable to create payment link.');
      }

      // 4. Only open an HTTPS checkout URL.
      const paymentUrl = new URL(rawPaymentUrl);
      if (paymentUrl.protocol !== 'https:') {
        throw new Error('Invalid checkout URL.');
      }

      // 5. Open Razorpay hosted checkout.
      await WebBrowser.openBrowserAsync(paymentUrl.toString());

      // Opening or closing the browser does not prove payment success.
      setPaymentMessage('Checkout requested. Payment status is not verified.');
    } catch (error) {
      Alert.alert(
        'Payment Error',
        error instanceof Error ? error.message : 'Something went wrong.'
      );
    } finally {
      paymentLock.current = false;
      setPaymentLoading(false);
    }
  };

  return (
    <SafeAreaView
      style={styles.container}
      edges={['bottom', 'left', 'right']}
    >
      <Stack.Screen options={{ title: 'My Cart' }} />

      {cartItems.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="cart-outline" size={80} color="#9CA3AF" />
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptyDescription}>
            Add some products to get started.
          </Text>
          <Pressable
            style={styles.shopButton}
            onPress={() => router.replace('/')}
          >
            <Text style={styles.shopButtonText}>Start Shopping</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.content}>
          <FlatList
            data={cartItems}
            keyExtractor={(item) => item.product.id}
            contentContainerStyle={styles.listContent}
            ListHeaderComponent={
              <View style={styles.header}>
                <Text style={styles.heading}>Your Cart</Text>
                <Text style={styles.description}>
                  {totalItems} {totalItems === 1 ? 'item' : 'items'} in your
                  cart
                </Text>
              </View>
            }
            renderItem={({ item }) => (
              <View style={styles.cartItem}>
                <Image
                  source={{ uri: item.product.image }}
                  style={styles.productImage}
                  resizeMode="cover"
                />
                <View style={styles.productDetails}>
                  <Text style={styles.productName}>{item.product.name}</Text>
                  <Text style={styles.productQuantity}>
                    {item.product.quantity}
                  </Text>
                  <Text style={styles.productPrice}>
                    ₹{item.product.price} × {item.count}
                  </Text>
                </View>

                <View style={styles.rightColumn}>
                  <Text style={styles.itemTotal}>
                    ₹{(item.product.price * item.count).toFixed(2)}
                  </Text>

                  {/* decrementQuantity drops the item from the cart when its count reaches 0 */}
                  <View style={styles.quantitySelector}>
                    <Pressable
                      style={styles.quantityButton}
                      onPress={() => decrementQuantity(item.product.id)}
                      accessibilityRole="button"
                      accessibilityLabel={`Decrease ${item.product.name} quantity`}
                    >
                      <Text style={styles.quantityButtonText}>−</Text>
                    </Pressable>

                    <Text style={styles.countText}>{item.count}</Text>

                    <Pressable
                      style={styles.quantityButton}
                      onPress={() => addToCart(item.product)}
                      accessibilityRole="button"
                      accessibilityLabel={`Increase ${item.product.name} quantity`}
                    >
                      <Text style={styles.quantityButtonText}>+</Text>
                    </Pressable>
                  </View>
                </View>
              </View>
            )}
          />

          <View style={styles.footer}>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Cart Total</Text>
              <Text style={styles.totalAmount}>₹{totalAmount.toFixed(2)}</Text>
            </View>

            <Text style={styles.testNote}>
              Test mode: Razorpay hosted checkout
            </Text>

            <Pressable
              style={[
                styles.paymentButton,
                paymentLoading && styles.disabledButton,
              ]}
              onPress={handlePayment}
              disabled={paymentLoading}
              accessibilityRole="button"
              accessibilityState={{
                disabled: paymentLoading,
                busy: paymentLoading,
              }}
            >
              {paymentLoading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.paymentButtonText}>
                  Pay ₹{totalAmount.toFixed(2)}
                </Text>
              )}
            </Pressable>

            {!!paymentMessage && (
              <Text style={styles.testNote} accessibilityLiveRegion="polite">
                {paymentMessage}
              </Text>
            )}
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F6F8' },
  content: { flex: 1 },
  listContent: { padding: 16 },
  header: { marginBottom: 20 },
  heading: { fontSize: 24, fontWeight: '700', color: '#18181B' },
  description: { fontSize: 14, color: '#6B7280', marginTop: 6 },
  cartItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
    gap: 12,
  },
  productImage: {
    width: 75,
    height: 75,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
  },
  productDetails: { flex: 1 },
  productName: { fontSize: 15, fontWeight: '700', color: '#18181B' },
  productQuantity: { fontSize: 12, color: '#71717A', marginTop: 4 },
  productPrice: { fontSize: 14, color: '#374151', marginTop: 6 },
  rightColumn: {
    alignItems: 'flex-end',
    gap: 10,
  },
  itemTotal: {
    fontSize: 15,
    fontWeight: '700',
    color: '#18181B',
  },
  // Same green quantity pill as ProductCard
  quantitySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#16A34A',
    borderRadius: 8,
    minHeight: 32,
  },
  quantityButton: {
    minWidth: 28,
    minHeight: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  countText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    minWidth: 18,
    textAlign: 'center',
  },
  footer: {
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: { fontSize: 17, fontWeight: '600', color: '#18181B' },
  totalAmount: { fontSize: 22, fontWeight: '700', color: '#15803D' },
  testNote: { fontSize: 12, color: '#71717A', marginTop: 10 },
  paymentButton: {
    backgroundColor: '#15803D',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    minHeight: 54,
  },
  paymentButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  disabledButton: { opacity: 0.6 },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#18181B',
    marginTop: 16,
  },
  emptyDescription: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 8,
  },
  shopButton: {
    backgroundColor: '#15803D',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 10,
    marginTop: 24,
  },
  shopButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
});
