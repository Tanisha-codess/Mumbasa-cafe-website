/** Everything the cafe owner will want to edit lives in this file. Content is from mumbasacafe.com. */

/** Dummy number. Replace with the cafe's WhatsApp number: country code first, digits only. */
const whatsappNumber = "910000000000";
const orderMessage = `Hi Mumbasa Cafe, I'd like to place an order.

Outlet:
Items:
Pickup or delivery:
Name:`;

export const site = {
  name: "Mumbasa Cafe",
  tagline: "We are an absolute “Community Driven” café.",
  orderUrl: `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(orderMessage)}`,
  privacyUrl: "https://mumbasacafe.com/privacypolicy",
  instagram: "https://www.instagram.com/mumbasacafe/",
  owner: "Shyam Food & Beverages",
  contacts: [
    { name: "Atul Goyal", phone: "+91 8109003953" },
    { name: "Vikas Goyal", phone: "+91 8109008180" },
  ],
  branches: [
    { name: "Metro Tower, Indore", address: "H-3, Metro Tower, Vijaynagar, Indore (M.P.) 452010", map: "https://maps.app.goo.gl/jrvwLU5CoKF1YKfb9" },
    { name: "The Hub, Indore", address: "G-16, The Hub, Scheme No. 78, Vijayanagar, Indore (M.P.) 452010", map: "https://maps.app.goo.gl/MbHimW25pN21r4d16" },
    { name: "Balewadi, Pune", address: "S-2, Amar Tech Park, Balewadi - Hinjawadi Rd, Patil Nagar, Balewadi, Pune, Maharashtra 411045", map: "https://maps.app.goo.gl/cqZuFNdFvjeFM1XYA" },
  ],
};

export const reviews = [
  { name: "Abhishek Bachhotiya", text: "Location of this cafe is something that people would always like to come back again and again for. Nice ambience and cool people around. A nice place to hangout with friends." },
  { name: "WFH HUBB", text: "This cafe is an absolute gem! The ambiance is cozy and inviting, with comfortable seating and warm lighting. The staff is friendly and attentive, and the menu offers a wide variety of delicious options." },
  { name: "Ankit Das", text: "One of my favorites at Indore. Visited there so many times. Staffs were courteous and friendly. Live music is there too. Surely the best time to visit this place is the evening time." },
  { name: "Sanchit Mishra", text: "Wonderful ambience, pocket friendly, comfortable surrounding, respectful serving and behaviour from the staff. A must visit for cafe buffs and friends. Loved it." },
  { name: "Ankita Sharma", text: "My favourite place for tea in Indore. I am basically from Gujarat, but whenever I am there in Indore I must visit this cafe specially for tea." },
];

export const photos = [
  { src: "/photos/store.jpg", alt: "Mumbasa Cafe seating with a lit wall mural" },
  { src: "/photos/gallery3.jpg", alt: "Filled sub roll" },
  { src: "/photos/gallery2.jpg", alt: "Tomato bruschetta" },
  { src: "/photos/gallery4.jpg", alt: "Grilled cheese sandwich" },
  { src: "/photos/gallery14.jpg", alt: "Chole bhature platter" },
  { src: "/photos/gallery12.jpg", alt: "Stuffed parathas" },
  { src: "/photos/gallery7.jpg", alt: "Vada pao" },
  { src: "/photos/gallery19.jpg", alt: "Layered iced coffee with orange" },
  { src: "/photos/gallery24.jpg", alt: "Chocolate shakes" },
];

export type MenuItem = { name: string; price: number; note?: string };
export type MenuSection = { group: "Beverages" | "Food"; title: string; note?: string; items: MenuItem[] };

/** Same sections, in the same order, as the printed menu. */
export const menu: MenuSection[] = [
  {
    group: "Beverages",
    title: "Hot, with milk",
    note: "Add hazelnut or caramel ₹40",
    items: [
      { name: "Chai (Ilaichi/Adrak)", price: 40 },
      { name: "Cortado", price: 100 },
      { name: "Cappuccino", price: 110 },
      { name: "Café Latte", price: 110 },
      { name: "Flat White", price: 130 },
      { name: "Café Mocha", price: 130 },
      { name: "Hot Chocolate", price: 150 },
      { name: "Hot Nutella", price: 180 },
    ],
  },
  {
    group: "Beverages",
    title: "Hot, without milk",
    items: [
      { name: "Green Tea", price: 50 },
      { name: "Lemon Tea", price: 50 },
      { name: "Espresso Shot", price: 80 },
      { name: "Americano", price: 100 },
      { name: "Affogato", price: 110 },
      { name: "Irish Coffee", price: 130 },
    ],
  },
  {
    group: "Beverages",
    title: "Cold coffee, with milk",
    note: "Add ice cream ₹30",
    items: [
      { name: "Classic Cold Coffee", price: 150 },
      { name: "Hazelnut Cold Coffee", price: 180 },
      { name: "Caramel Cold Coffee", price: 180 },
      { name: "Cold Coffee with Brownie", price: 220 },
      { name: "Irish Cold Coffee", price: 220 },
    ],
  },
  {
    group: "Beverages",
    title: "Cold coffee, without milk",
    items: [
      { name: "Iced Americano", price: 100 },
      { name: "Iced Mocha", price: 130 },
      { name: "Vietnamese Express", price: 170, note: "With orange juice" },
    ],
  },
  {
    group: "Beverages",
    title: "Mocktails & coolers",
    items: [
      { name: "Lemonade", price: 90 },
      { name: "Lemon Soda", price: 100 },
      { name: "Virgin Mojito", price: 130 },
      { name: "Green Apple Mojito", price: 160 },
      { name: "Watermelon Mojito", price: 160 },
      { name: "Orange Sunrise", price: 160 },
      { name: "Passion Fruit Mojito", price: 160 },
      { name: "Blueberry Mojito", price: 180 },
      { name: "Blue Ocean Mojito", price: 180 },
    ],
  },
  {
    group: "Beverages",
    title: "Iced tea",
    items: [
      { name: "Lemon Iced Tea", price: 110 },
      { name: "Peach Iced Tea", price: 110 },
      { name: "Strawberry Iced Tea", price: 120 },
    ],
  },
  {
    group: "Beverages",
    title: "Shakes",
    items: [
      { name: "Banana Shake", price: 70 },
      { name: "Pineapple Shake", price: 120 },
      { name: "Strawberry Shake", price: 160 },
      { name: "Chocolate Shake", price: 160 },
      { name: "Blueberry Shake", price: 180 },
      { name: "Kit-Kat Shake", price: 200 },
      { name: "Oreo Shake", price: 200 },
      { name: "Brownie Shake", price: 210 },
      { name: "Nutella Shake", price: 220 },
      { name: "Lotus Biscoff Shake", price: 250 },
    ],
  },
  {
    group: "Food",
    title: "Healthy bowls",
    items: [
      { name: "Masala Oats", price: 100 },
      { name: "Whole Wheat Seviyan", price: 120, note: "Handmade" },
      { name: "Peanut Chaat", price: 120 },
      { name: "Veg Paneer Saute", price: 150 },
      { name: "Stir Fry Exotic Veg, Italian Style", price: 170 },
    ],
  },
  {
    group: "Food",
    title: "Open toasts & breads",
    items: [
      { name: "Maska Bun", price: 50 },
      { name: "Butter Toast", price: 70 },
      { name: "Cheese Chilly Garlic Toast", price: 150 },
      { name: "Cherry Tomato & Caramelized Onion Bruschetta", price: 200 },
    ],
  },
  {
    group: "Food",
    title: "Sub style",
    items: [
      { name: "NY Styled Hot Dog", price: 150 },
      { name: "Falafel Sub", price: 180 },
      { name: "Exotic Veggie Sub", price: 200 },
    ],
  },
  {
    group: "Food",
    title: "Sandwiches",
    items: [
      { name: "Bombay Kaccha", price: 80 },
      { name: "Masala Sandwich", price: 90 },
      { name: "Veg Grilled Sandwich", price: 100 },
      { name: "Cheese Chutney Sandwich", price: 120 },
      { name: "Indori Masala Sandwich", price: 120 },
      { name: "Veg Tandoori Sandwich", price: 130 },
      { name: "Cheese Corn Sandwich", price: 140 },
      { name: "Paneer Makhni Sandwich", price: 150 },
      { name: "Korean Styled Grilled Cream & Cheese Sandwich", price: 180 },
      { name: "Mumbasa Club Special", price: 220 },
    ],
  },
  {
    group: "Food",
    title: "Pizzas",
    note: "Thin crust, 9 inches",
    items: [
      { name: "Cheese Margherita Pizza", price: 180 },
      { name: "Golden Corn Pizza", price: 200 },
      { name: "BBQ Pizza", price: 250 },
      { name: "Spicy Paneer Pizza", price: 250 },
      { name: "Exotic Veg. Over Loaded Pizza", price: 250 },
    ],
  },
  {
    group: "Food",
    title: "Pastas",
    items: [
      { name: "Indian Masala Pasta", price: 180 },
      { name: "Alfredo Pasta", price: 200 },
      { name: "Arrabbiata Pasta", price: 200 },
      { name: "Pink Sauce Pasta", price: 220 },
      { name: "Mac n Cheese", price: 250 },
    ],
  },
  {
    group: "Food",
    title: "Burgers",
    items: [
      { name: "Mumbaiya Vada-Pao", price: 50 },
      { name: "Classic Veg. Burger", price: 100 },
      { name: "Cheese Burger", price: 130 },
    ],
  },
  {
    group: "Food",
    title: "Maggi",
    items: [
      { name: "Classic Masala Maggi", price: 80 },
      { name: "Double Masala Maggi", price: 90 },
      { name: "Cheese Masala Maggi", price: 110 },
      { name: "Veg-Cheese Maggi", price: 120 },
      { name: "Punjabi Tadka Maggi", price: 150 },
    ],
  },
  {
    group: "Food",
    title: "Ramen",
    items: [
      { name: "Korean Styled Ramen", price: 230 },
      { name: "Japanese Styled Ramen", price: 250 },
      { name: "Korean Ramen Rice Paper Bows", price: 250, note: "3 pieces" },
    ],
  },
  {
    group: "Food",
    title: "Finger food & appetizers",
    items: [
      { name: "Classic Salted Fries", price: 120 },
      { name: "Peri Fries", price: 140 },
      { name: "Crispy Corn", price: 150 },
      { name: "Cheese Loaded Fries NY Style", price: 200 },
      { name: "Cheese Jalapeno Cigar", price: 200 },
      { name: "Fully Loaded Nachos", price: 250 },
      { name: "Paneer Popcorn", price: 200 },
      { name: "Corn & Cheese Croquettes", price: 220 },
    ],
  },
  {
    group: "Food",
    title: "Wraps & rolls",
    items: [
      { name: "Healthy Veg Patty Wrap", price: 120 },
      { name: "Paneer Kathi Roll", price: 150 },
      { name: "Falafel Wrap", price: 180 },
    ],
  },
  {
    group: "Food",
    title: "Parathas",
    note: "2 pieces",
    items: [
      { name: "Stuffed Aloo Paratha", price: 120 },
      { name: "Stuffed Paneer Paratha", price: 160 },
    ],
  },
  {
    group: "Food",
    title: "Chinese inspired",
    items: [
      { name: "Veg Hakka Noodles", price: 120 },
      { name: "Burnt Garlic Noodles", price: 150 },
      { name: "Veg Fried Rice", price: 150 },
      { name: "Paneer Fried Rice", price: 180 },
      { name: "Manchurian Fried Rice", price: 180 },
      { name: "Manchurian Dry/Gravy", price: 200 },
      { name: "Old School Chili Paneer", price: 220 },
      { name: "Mongolian Styled Rice Noodles", price: 220 },
      { name: "Honey Chili Potatoes", price: 220 },
    ],
  },
  {
    group: "Food",
    title: "Mini meals & rice bowls",
    items: [
      { name: "Butter Khichdi", price: 120 },
      { name: "Butter Pav Bhaji", price: 140 },
      { name: "Chola Bhatura", price: 150 },
      { name: "Paneer Makhni", price: 200, note: "With paratha or jeera rice" },
      { name: "Dal Makhni", price: 200, note: "With paratha or jeera rice" },
      { name: "Chole Masala", price: 200, note: "With paratha or jeera rice" },
      { name: "Rajma", price: 200, note: "With paratha or jeera rice" },
      { name: "Green Thai Curry Rice Bowl", price: 250 },
    ],
  },
  {
    group: "Food",
    title: "Desserts",
    items: [
      { name: "Choco Brownie with Ice Cream", price: 100 },
      { name: "Churros", price: 200 },
      { name: "Instant Donuts", price: 250 },
    ],
  },
];
