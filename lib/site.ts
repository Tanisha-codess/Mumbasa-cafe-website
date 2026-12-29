/** Everything the cafe owner will want to edit lives in this file. */
export const site = {
  name: "Mumbasa Cafe",
  logo: "MUMBASA",
  tagline: "Bagels built in layers, coffee poured slowly.",
  // TODO: replace these with the cafe's real details.
  address: ["Your street address", "City, PIN code"],
  phone: "",
  email: "",
  instagram: "",
  hours: [
    { days: "Monday to Friday", time: "8 am – 10 pm" },
    { days: "Saturday and Sunday", time: "9 am – 11 pm" },
  ],
};

export type MenuItem = { name: string; note: string; price: number };

// TODO: sample dishes and prices, to be replaced with the real menu.
export const menu: Record<string, MenuItem[]> = {
  Bagels: [
    { name: "The Mumbasa Stack", note: "Cream cheese, salmon, cucumber, red onion", price: 420 },
    { name: "Garden Layer", note: "Herbed cheese, cucumber, tomato, rocket", price: 290 },
    { name: "Smoked Paneer", note: "Charred paneer, mint labneh, pickled onion", price: 320 },
    { name: "Egg & Chilli", note: "Soft egg, green chilli butter, cheddar", price: 280 },
    { name: "Plain & Toasted", note: "Salted butter or cream cheese", price: 160 },
  ],
  Coffee: [
    { name: "Espresso", note: "Double shot", price: 140 },
    { name: "Flat White", note: "Double shot, silky milk", price: 210 },
    { name: "Cardamom Latte", note: "Fresh pods, a little jaggery", price: 240 },
    { name: "Cold Brew", note: "Steeped overnight, over ice", price: 230 },
    { name: "Masala Chai", note: "Ginger, clove, full-cream milk", price: 120 },
  ],
  Sweets: [
    { name: "Cinnamon Bagel", note: "Brown sugar crust, vanilla cream", price: 220 },
    { name: "Coconut Cake", note: "Toasted coconut, lime syrup", price: 240 },
    { name: "Dark Chocolate Cookie", note: "Sea salt, still warm", price: 150 },
    { name: "Date & Walnut Loaf", note: "Thick slice, salted butter", price: 180 },
  ],
};
