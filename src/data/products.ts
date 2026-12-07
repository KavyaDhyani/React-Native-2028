export type Product = {
  id: string;
  name: string;
  image: string;
  categoryID: string;
  quantity: string;
  price: number;
};

export const products: Product[] = [
  // 1. Fruits
  {
    id: "p1",
    name: "Fresh Red Apples",
    image: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=400",
    categoryID: "1",
    quantity: "1 kg",
    price: 140,
  },
  {
    id: "p2",
    name: "Cavendish Bananas",
    image: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400",
    categoryID: "1",
    quantity: "1 kg",
    price: 50,
  },
  {
    id: "p3",
    name: "Alphonso Mangoes",
    image: "https://images.unsplash.com/photo-1553279768-865429fa0078?w=400",
    categoryID: "1",
    quantity: "1 kg",
    price: 320,
  },
  {
    id: "p4",
    name: "Seedless Watermelon",
    image: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=400",
    categoryID: "1",
    quantity: "1 pc (approx. 2 kg)",
    price: 80,
  },

  // 2. Vegetables
  {
    id: "p5",
    name: "Hybrid Tomatoes",
    image: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=400",
    categoryID: "2",
    quantity: "1 kg",
    price: 40,
  },
  {
    id: "p6",
    name: "Farm Fresh Potatoes",
    image: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400",
    categoryID: "2",
    quantity: "1 kg",
    price: 35,
  },
  {
    id: "p7",
    name: "Fresh Red Onions",
    image: "https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=400",
    categoryID: "2",
    quantity: "1 kg",
    price: 45,
  },
  {
    id: "p8",
    name: "Fresh Spinach (Palak)",
    image: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400",
    categoryID: "2",
    quantity: "250 g",
    price: 25,
  },

  // 3. Dairy & Eggs
  {
    id: "p9",
    name: "Fresh Whole Milk",
    image: "https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400",
    categoryID: "3",
    quantity: "1 L",
    price: 65,
  },
  {
    id: "p10",
    name: "Farm Fresh Brown Eggs",
    image: "https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=400",
    categoryID: "3",
    quantity: "Pack of 6",
    price: 60,
  },
  {
    id: "p11",
    name: "Fresh Malai Paneer",
    image: "https://images.unsplash.com/photo-1631451095765-2c91616fc9e6?w=400",
    categoryID: "3",
    quantity: "200 g",
    price: 95,
  },
  {
    id: "p12",
    name: "Salted Table Butter",
    image: "https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=400",
    categoryID: "3",
    quantity: "100 g",
    price: 58,
  },

  // 4. Snacks
  {
    id: "p13",
    name: "Classic Salted Potato Chips",
    image: "https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=400",
    categoryID: "4",
    quantity: "50 g",
    price: 20,
  },
  {
    id: "p14",
    name: "Roasted & Salted Almonds",
    image: "https://images.unsplash.com/photo-1508061252445-535e5d432988?w=400",
    categoryID: "4",
    quantity: "200 g",
    price: 220,
  },
  {
    id: "p15",
    name: "Rich Dark Chocolate Bar",
    image: "https://images.unsplash.com/photo-1549007994-cb92caebd54b?w=400",
    categoryID: "4",
    quantity: "100 g",
    price: 110,
  },

  // 5. Beverages
  {
    id: "p16",
    name: "100% Pure Orange Juice",
    image: "https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=400",
    categoryID: "5",
    quantity: "1 L",
    price: 130,
  },
  {
    id: "p17",
    name: "Pure Tender Coconut Water",
    image: "https://images.unsplash.com/photo-1544145945-f90425340c7e?w=400",
    categoryID: "5",
    quantity: "200 ml",
    price: 50,
  },
  {
    id: "p18",
    name: "Cold Brew Coffee Can",
    image: "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=400",
    categoryID: "5",
    quantity: "250 ml",
    price: 99,
  },
  {
    id: "p19",
    name: "Organic Green Tea Bags",
    image: "https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?w=400",
    categoryID: "5",
    quantity: "25 bags",
    price: 160,
  },

  // 6. Bakery
  {
    id: "p20",
    name: "100% Whole Wheat Bread",
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400",
    categoryID: "6",
    quantity: "400 g",
    price: 45,
  },
  {
    id: "p21",
    name: "Butter Croissants",
    image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400",
    categoryID: "6",
    quantity: "Pack of 2",
    price: 120,
  },
  {
    id: "p22",
    name: "Soft Burger Buns",
    image: "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=400",
    categoryID: "6",
    quantity: "Pack of 4",
    price: 40,
  },

  // 7. Personal Care
  {
    id: "p23",
    name: "Herbal Neem Body Wash",
    image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=400",
    categoryID: "7",
    quantity: "250 ml",
    price: 175,
  },
  {
    id: "p24",
    name: "Moisturizing Shampoo",
    image: "https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?w=400",
    categoryID: "7",
    quantity: "350 ml",
    price: 240,
  },
  {
    id: "p25",
    name: "Gentle Foaming Face Wash",
    image: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400",
    categoryID: "7",
    quantity: "150 ml",
    price: 190,
  },

  // 8. Household
  {
    id: "p26",
    name: "Citrus Dishwash Gel",
    image: "https://images.unsplash.com/photo-1585421514738-01798e348b17?w=400",
    categoryID: "8",
    quantity: "750 ml",
    price: 145,
  },
  {
    id: "p27",
    name: "Disinfectant Surface Spray",
    image: "https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?w=400",
    categoryID: "8",
    quantity: "500 ml",
    price: 125,
  },
  {
    id: "p28",
    name: "2-Ply Kitchen Paper Towel",
    image: "https://images.unsplash.com/photo-1583947215259-38e31be8751f?w=400",
    categoryID: "8",
    quantity: "Pack of 2",
    price: 110,
  },

  // 9. Instant Food
  {
    id: "p29",
    name: "Classic Masala Noodles",
    image: "https://images.unsplash.com/photo-1612927601601-6638404737ce?w=400",
    categoryID: "9",
    quantity: "Pack of 4",
    price: 60,
  },
  {
    id: "p30",
    name: "Rolled Breakfast Oats",
    image: "https://images.unsplash.com/photo-1586444248902-2f64eddc13df?w=400",
    categoryID: "9",
    quantity: "1 kg",
    price: 190,
  },
  {
    id: "p31",
    name: "Durum Wheat Pasta",
    image: "https://images.unsplash.com/photo-1551462147-ff29053bfc14?w=400",
    categoryID: "9",
    quantity: "500 g",
    price: 85,
  },

  // 10. Meat & Seafood
  {
    id: "p32",
    name: "Fresh Boneless Chicken Breast",
    image: "https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=400",
    categoryID: "10",
    quantity: "500 g",
    price: 180,
  },
  {
    id: "p33",
    name: "Cleaned Fresh Prawns",
    image: "https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?w=400",
    categoryID: "10",
    quantity: "250 g",
    price: 290,
  },
  {
    id: "p34",
    name: "Fresh Salmon / Fish Fillet",
    image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=400",
    categoryID: "10",
    quantity: "500 g",
    price: 350,
  },

  // 11. Frozen Foods
  {
    id: "p35",
    name: "Frozen Green Sweet Peas",
    image: "https://images.unsplash.com/photo-1592394533824-9440e5d68530?w=400",
    categoryID: "11",
    quantity: "500 g",
    price: 90,
  },
  {
    id: "p36",
    name: "Crispy French Fries",
    image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400",
    categoryID: "11",
    quantity: "400 g",
    price: 115,
  },
  {
    id: "p37",
    name: "Vanilla Bean Ice Cream Tub",
    image: "https://images.unsplash.com/photo-1501443762994-82bd5dace89a?w=400",
    categoryID: "11",
    quantity: "700 ml",
    price: 210,
  },

  // 12. Baby Care
  {
    id: "p38",
    name: "Gentle Baby Wet Wipes",
    image: "https://images.unsplash.com/photo-1519689680058-324335c77eba?w=400",
    categoryID: "12",
    quantity: "Pack of 72",
    price: 160,
  },
  {
    id: "p39",
    name: "Tear-Free Baby Shampoo",
    image: "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400",
    categoryID: "12",
    quantity: "200 ml",
    price: 185,
  },
  {
    id: "p40",
    name: "Gentle Baby Moisturizing Lotion",
    image: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400",
    categoryID: "12",
    quantity: "200 ml",
    price: 195,
  },
];
