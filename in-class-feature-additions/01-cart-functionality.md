# In-Class Feature Addition 01 — Quick-Kart Cart Functionality

**Class 5 | 8 December 2026 | Duration: 120 minutes | Individual implementation**

## Scenario

You are a mobile developer working on Quick-Kart, a grocery delivery application. The application already displays categories and products fetched from Supabase. Customers can add products and change their quantities. However, they cannot see a consolidated cart summary or navigate to a dedicated cart screen.

Your task is to extend the existing application into a working shopping-cart experience. Treat this document as a feature specification, not a step-by-step solution. Read the existing code, plan your changes, implement, and test them.

## Learning outcomes

- Extend a typed React Context without breaking existing consumers.
- Calculate derived values using array methods rather than duplicate state.
- Build reusable components using React Native layout and conditional rendering.
- Share state across screens using Expo Router and Context API.
- Handle empty states and verify state consistency across navigation.

## 1. Starting point and setup (10 minutes)

Use the latest classroom repository: [React-Native-2028](https://github.com/mrinal1224/React-Native-2028). If you already maintain your own course repository, bring its Quick-Kart code up to the current baseline without overwriting your own work.

Inspect these files first:

| File | Existing responsibility |
| --- | --- |
| `src/context/CartContext.tsx` | Stores cart items and exposes add, decrement and count operations |
| `src/types/cart.ts` | Defines a cart item containing a product and count |
| `src/components/ProductCard.tsx` | Displays ADD or quantity controls through useCart |
| `src/app/category/[id].tsx` | Fetches products and renders category-specific product grid |
| `src/app/_layout.tsx` | Wraps the navigation stack in CartProvider |

Run the app with your existing Supabase configuration. Confirm that products load and ADD, + and − work before making changes. If you use Ionicons, install the compatible package:

```bash
npx expo install @expo/vector-icons
```

Do not commit your .env file or any private credentials.

## 2. Feature A — Extend the cart context (25 minutes)

Update `src/context/CartContext.tsx` while preserving all existing functionality.

Expose these additional members through both the context type and provider value:

```tsx
totalItems: number;
totalAmount: number;
removeFromCart: (productId: string) => void;
clearCart: () => void;
```

### Requirements

- totalItems is the sum of all product counts, not the number of distinct products.
- totalAmount is the sum of each product's unit price multiplied by its count.
- removeFromCart removes all units of the specified product.
- clearCart empties the cart.
- Existing addToCart, decrementQuantity and getProductCount must continue to work.
- Never store negative or zero counts in the cart.

### Hints

Use reduce for aggregation, filter for removing entries, and functional state updates for changes based on previous state. Do not introduce additional useState variables for totals: they are derived from cartItems on every render. Do not mutate existing state arrays or their objects.

Example:

| Product | Unit price | Count | Line total |
| --- | ---: | ---: | ---: |
| Milk | ₹30 | 2 | ₹60 |
| Butter | ₹95 | 1 | ₹95 |
| Paneer | ₹120 | 1 | ₹120 |
| **Total** | | **4** | **₹275** |

There are three unique products but four units. Removing Milk should leave two units worth ₹215.

## 3. Feature B — Floating cart bar (30 minutes)

Create `src/components/FloatingCartBar.tsx` and integrate it into `src/app/category/[id].tsx`.

### Requirements

- Display a green floating bar at the bottom of the category screen.
- Display the current total units and cart amount with two decimal places.
- Use singular "item" and plural "items" appropriately.
- Include a View Cart pressable control and an optional shopping bag/chevron icon.
- Hide the bar completely when the cart is empty.
- Update the bar immediately when a product is added or removed, including products in other categories.
- Keep the bar visible while scrolling. The final product must remain reachable and must not be obscured.
- Respect the bottom safe area on the device.
- Initially you may log a message on press; replace that behaviour in Feature C.

### UI reference (illustrative, not a pixel-perfect requirement)

```text
+--------------------------------------+
| Dairy                                |
| +---------------+ +----------------+ |
| | Milk          | | Butter         | |
| | 500 ml        | | 100 g          | |
| | Rs 30  [-2+]  | | Rs 95  [-1+]   | |
| +---------------+ +----------------+ |
|                                      |
| +----------------------------------+ |
| | 3 items           View Cart  >   | |
| | Rs 155.00                        | |
| +----------------------------------+ |
+--------------------------------------+
```

### Hints

- Read totals directly from useCart; the component does not need its own cart state.
- Return null when totalItems is zero.
- Use Pressable, View, Text and StyleSheet.
- Explore position: 'absolute', bottom, left, right and zIndex. Use a flex: 1 parent within the safe area; render the bar as a sibling of FlatList, not as a list row.
- Add conditional bottom padding to the FlatList content container while the bar is visible.
- ProductCard already consumes context; do not reintroduce a required onAdd prop or maintain a second local cart.

## 4. Feature C — Dedicated cart screen (35 minutes)

Create `src/app/cart.tsx`. Expo Router makes this file available as the /cart route. Connect the View Cart button in FloatingCartBar to that route.

### Requirements

- Set a navigation header title such as "My Cart".
- Display selected products using FlatList with a stable product ID as the key.
- Each row displays the product image, name, packaging quantity, unit price, number of units and line subtotal.
- Display total number of units and total cart amount.
- Display an empty-cart message with a Start Shopping action when there are no products.
- Back navigation should return to the category screen without resetting the cart.
- Do not fetch the cart from Supabase or pass the cart array through route parameters.
- Do not create another CartProvider around the cart screen.

### UI reference

```text
+--------------------------------------+
| < My Cart                            |
| Your Cart                            |
| 3 items in your cart                 |
|                                      |
| [Image] Milk              Rs 60.00   |
|         500 ml                       |
|         Rs 30 x 2                    |
|                                      |
| [Image] Butter            Rs 95.00   |
|         100 g                        |
|         Rs 95 x 1                    |
|                                      |
| Cart Total               Rs 155.00   |
+--------------------------------------+
```

### Hints

Use useRouter and explore router.push('/cart'), router.back() and router.replace('/'). A replace action replaces the current route, not the entire navigation history. Use Stack.Screen to configure the title. Access cartItems and totals via useCart. Calculate each line subtotal from the product price and count. Remember that product.quantity is the packaging description (e.g. 500 ml), while item.count is the number of packs selected.

Keep the baseline cart screen read-only for this milestone. Editing quantities directly in the cart screen is a stretch task below.

## 5. Verification and submission (20 minutes)

Use your actual product prices when testing; sample numbers below are illustrative.

| Test | Expected result |
| --- | --- |
| Open category with no items | Floating bar hidden |
| Add milk priced ₹30 | ADD becomes quantity 1; bar shows 1 item, ₹30.00 |
| Increment milk | Quantity 2; bar shows ₹60.00 |
| Add butter priced ₹95 in another category | Combined total is 3 items, ₹155.00 |
| Open View Cart | Both products displayed; line totals ₹60 and ₹95 |
| Navigate back | Product quantity and cart totals remain unchanged |
| Remove last unit of a product | Product disappears from cart data |
| Remove final unit | Bar disappears |
| Open cart route with an empty cart (e.g. via a temporary debug link) | Empty message and Start Shopping action work |
| Scroll a long category list | Last product is not blocked by the bar |
| Check removeFromCart and clearCart via a temporary development control or test | Entire selected product or entire cart removed respectively |
| Reload the app | In-memory cart resets; this is expected for today's scope |

Remove temporary debug controls and logs before submission. Check for TypeScript errors using `npx tsc --noEmit` and resolve errors introduced by your changes.

### Troubleshooting guide

| Symptom | Check |
| --- | --- |
| ProductCard asks for onAdd | You may be using an old props-based version; compare with the baseline context-based card. |
| ADD does not change to quantity controls | Verify addToCart, getProductCount and the shared provider. |
| Bar never appears | Check whether it is mounted, whether totals are exposed in the provider, and whether totalItems changes. |
| Last row is hidden | Check conditional list bottom padding. |
| Cart is empty after navigation | Verify both screens consume the same root provider. |
| Icon module missing | Install the Expo-compatible icon package and restart Metro if needed. |

### Deliverables

- Commit your implementation to your existing React Native course repository; do not create a new repository or resubmit the repository form.
- Use meaningful commits, for example: extend cart context, add floating cart bar, add cart screen.
- Add screenshots of the floating cart bar and populated cart screen to your repository or README.
- Include a short explanation of derived state and how both screens share cart data.
- Be prepared to demonstrate the complete flow and explain your own code.

## Optional stretch tasks (only after core requirements)

- Extract a reusable CartItemCard component.
- Add +/− controls and a remove action on the cart screen; both screens must stay synchronized.
- Add a Clear Cart action with confirmation.
- Build a separate BillSummary component with clearly labelled item subtotal and illustrative delivery/handling charges. Do not confuse the item subtotal with final payable amount.

## Out of scope today

Persistent cart storage (AsyncStorage), authentication, addresses, actual checkout/order placement, payments and database schema changes. Do not implement these at the expense of the core milestone.

## Definition of done

A user can browse products, add and adjust quantities, see a floating live cart summary, open a dedicated cart screen, view correct product and cart totals, and navigate back without losing the current session's cart state. All existing product browsing functionality must continue to work.

**Implement independently. Use the existing code and documentation as references; the complete implementation is intentionally not provided.**
