const svg = (label, color) =>
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='300' height='200'><rect width='100%' height='100%' fill='${color}'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' font-family='Arial' font-size='22' fill='white'>${label}</text></svg>`
  );

export const initialItems = [
  {
    id: 1,
    title: "Calculus Textbook",
    category: "Textbooks",
    price: 250,
    description: "Calculus early transcendentals, 8th edition. Good condition.",
    image: svg("Calculus Book", "#2563eb"),
    seller: "Ahmed Ali",
    sellerId: "seed",
    reviews: [{ id: 1, user: "Sara", comment: "Great condition, fast deal!" }],
  },
  {
    id: 2,
    title: "Scientific Calculator",
    category: "Electronics",
    price: 400,
    description: "Casio fx-991 with cover. Barely used.",
    image: svg("Calculator", "#059669"),
    seller: "Mona Hassan",
    sellerId: "seed",
    reviews: [],
  },
  {
    id: 3,
    title: "Drawing Set",
    category: "Supplies",
    price: 120,
    description: "Engineering drawing set with T-square and pencils.",
    image: svg("Drawing Set", "#d97706"),
    seller: "Omar Khaled",
    sellerId: "seed",
    reviews: [],
  },
];
