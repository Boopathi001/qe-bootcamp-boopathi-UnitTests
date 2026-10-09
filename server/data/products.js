const UNSPLASH = (id) => `https://images.unsplash.com/photo-${id}?w=500&h=500&fit=crop&auto=format`;

export const products = [
  { id: 1, name: "Samsung Galaxy S24", category: "phones", price: 799, description: "Flagship Android smartphone with AMOLED display.", image: UNSPLASH("1511707171634-5f897ff02aa9") },
  { id: 2, name: "iPhone 15", category: "phones", price: 999, description: "Apple smartphone with A16 Bionic chip.", image: UNSPLASH("1592750475338-74b7b21085ab") },
  { id: 3, name: "Nokia Edge", category: "phones", price: 299, description: "Budget-friendly phone with long battery life.", image: UNSPLASH("1580910051074-3eb694886505") },
  { id: 4, name: "Dell Inspiron 15", category: "laptops", price: 899, description: "15-inch laptop for everyday productivity.", image: UNSPLASH("1496181133206-80ce9b88a853") },
  { id: 5, name: "MacBook Pro 14", category: "laptops", price: 1999, description: "Apple laptop with M3 chip.", image: UNSPLASH("1517336714731-489689fd1ca8") },
  { id: 6, name: "Lenovo ThinkPad", category: "laptops", price: 1099, description: "Business laptop with strong build quality.", image: UNSPLASH("1541807084-5c52b6b3adef") },
  { id: 7, name: "Apple Monitor 24", category: "monitors", price: 399, description: "24-inch Retina display monitor.", image: UNSPLASH("1527443224154-c4a3942d3acf") },
  { id: 8, name: "Dell UltraSharp 27", category: "monitors", price: 449, description: "27-inch 4K monitor for professionals.", image: UNSPLASH("1586210579191-33b45e38fa2c") }
];

export function getAllProducts() {
  return products;
}

export function getProductById(id) {
  return products.find((p) => p.id === Number(id));
}

export function getProductsByCategory(category) {
  return products.filter((p) => p.category === category);
}
