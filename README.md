# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Cart feature (In-class feature 01)

![Floating cart bar](screenshots/floating-cart-bar.png)
![Cart screen](screenshots/cart-screen.png)

### Derived state

The cart keeps one piece of state: `cartItems` in `src/context/CartContext.tsx` (each entry is a product and its `count`). `totalItems` and `totalAmount` are not stored as separate state. They are calculated with `reduce` from `cartItems` on every render, so they can never go out of sync with the items. `totalItems` adds up the counts (2 milk + 1 butter = 3 items), and `totalAmount` adds up price × count for each product. `decrementQuantity` filters out any item whose count drops to 0, so the cart never holds zero or negative counts.

### How the screens share cart data

`CartProvider` wraps the whole navigation `Stack` in `src/app/_layout.tsx`, so every screen reads the same cart through `useCart()`:

- `ProductCard` calls `addToCart` / `decrementQuantity` and shows the current count.
- `FloatingCartBar` (on the category screen) reads `totalItems` and `totalAmount`, hides itself when the cart is empty, and opens the cart with `router.push('/cart')`.
- `src/app/cart.tsx` reads `cartItems` and the totals, and lists each product with its line total (price × count). Its − / + buttons call the same `decrementQuantity` / `addToCart`, so a product whose count reaches 0 disappears from the cart, and the category screen shows the new count when you go back.

The cart is not passed through route params or fetched from Supabase, so going back from the cart keeps the same quantities. It lives in memory, so reloading the app empties it, which is expected for this class.

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **src/app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **example** directory and create a blank **src/app** directory where you can start developing.

### Other setup steps

- To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
