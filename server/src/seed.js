import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const products = [
  { name: "Butter Croissant 100g", description: "Flaky and buttery", price: 45, originalPrice: 50, image: "https://raw.githubusercontent.com/avinashdm/gs-images/main/greencart/zvoeqbvrbrt7atqj0dbu.png", category: "bakery", unit: "100g", stock: 100 },
  { name: "Organic Quinoa 500g", description: "High protein, Gluten-free", price: 420, originalPrice: 450, image: "https://raw.githubusercontent.com/avinashdm/gs-images/main/greencart/cxrrgnf12xuhkr4dyhi2.png", category: "pantry-staples", unit: "500g", stock: 100, isOrganic: true },
  { name: "Brown Bread 400g", description: "Soft and healthy, Ideal for breakfast", price: 35, originalPrice: 40, image: "https://raw.githubusercontent.com/avinashdm/gs-images/main/greencart/vy1xa7zovcu22smzapzv.png", category: "bakery", unit: "400g", stock: 100 },
  { name: "Barley 1kg", description: "Rich in fiber, Helps digestion", price: 140, originalPrice: 150, image: "https://raw.githubusercontent.com/avinashdm/gs-images/main/greencart/spb5sgy8g24rned9nwog.png", category: "pantry-staples", unit: "1kg", stock: 100 },
  { name: "Knorr Cup Soup 70g", description: "Convenient and tasty", price: 30, originalPrice: 35, image: "https://raw.githubusercontent.com/avinashdm/gs-images/main/greencart/vnzb2qbwtpab5gnqvx0f.png", category: "pantry-staples", unit: "70g", stock: 100 },
  { name: "Maggi Noodles 280g", description: "Instant and easy to cook", price: 50, originalPrice: 55, image: "https://raw.githubusercontent.com/avinashdm/gs-images/main/greencart/dsep7owmwvfrukzbslqo.png", category: "pantry-staples", unit: "280g", stock: 100 },
  { name: "Sprite 1.5L", description: "Chilled and refreshing", price: 60, originalPrice: 75, image: "https://raw.githubusercontent.com/avinashdm/gs-images/main/greencart/daiglpvgna1dlhjplbve.png", category: "beverages", unit: "1.5L", stock: 100 },
  { name: "Carrot 500g", description: "Sweet and crunchy, Good for eyesight", price: 44, originalPrice: 50, image: "https://raw.githubusercontent.com/avinashdm/gs-images/main/greencart/ceqgisupuizyste9aifg.png", category: "fruits-vegetables", unit: "500g", stock: 100, isOrganic: true },
  { name: "Coca-Cola 1.5L", description: "Perfect for parties, Best served chilled", price: 75, originalPrice: 80, image: "https://raw.githubusercontent.com/avinashdm/gs-images/main/greencart/eljxcdud6fduwfim5rdx.png", category: "beverages", unit: "1.5L", stock: 100 },
  { name: "Brown Rice 1kg", description: "Whole grain and nutritious", price: 110, originalPrice: 120, image: "https://raw.githubusercontent.com/avinashdm/gs-images/main/greencart/dboutcrkdjhoxcvbbqne.png", category: "pantry-staples", unit: "1kg", stock: 100 },
  { name: "Eggs 12 pcs", description: "Farm fresh, Rich in protein", price: 85, originalPrice: 90, image: "https://raw.githubusercontent.com/avinashdm/gs-images/main/greencart/cnjrpbcnqesqxy1wr30g.png", category: "dairy-eggs", unit: "12pcs", stock: 100 },
  { name: "Banana 1 kg", description: "Sweet and ripe, High in potassium", price: 45, originalPrice: 50, image: "https://raw.githubusercontent.com/avinashdm/gs-images/main/greencart/dsnmko6gqtyw31okby80.png", category: "fruits-vegetables", unit: "1kg", stock: 100 },
  { name: "Basmati Rice 5kg", description: "Long grain and aromatic, Perfect for biryani", price: 520, originalPrice: 550, image: "https://raw.githubusercontent.com/avinashdm/gs-images/main/greencart/evuovl2nlwdjukosfz23.png", category: "pantry-staples", unit: "5kg", stock: 100 },
  { name: "Onion 500g", description: "Fresh and pungent, A kitchen staple", price: 45, originalPrice: 50, image: "https://raw.githubusercontent.com/avinashdm/gs-images/main/greencart/wnvtwlm2tphqburhsmyc.png", category: "fruits-vegetables", unit: "500g", stock: 100 },
  { name: "7 Up 1.5L", description: "Refreshing lemon-lime flavor", price: 70, originalPrice: 76, image: "https://raw.githubusercontent.com/avinashdm/gs-images/main/greencart/qt1ypzsoqni12ghf2ryp.png", category: "beverages", unit: "1.5L", stock: 100 },
  { name: "Spinach 500g", description: "Rich in iron, High in vitamins", price: 15, originalPrice: 18, image: "https://raw.githubusercontent.com/avinashdm/gs-images/main/greencart/bhrtl76sscvmeiq4kchm.png", category: "fruits-vegetables", unit: "500g", stock: 100, isOrganic: true },
  { name: "Orange 1 kg", description: "Juicy and sweet, Rich in Vitamin C", price: 75, originalPrice: 80, image: "https://raw.githubusercontent.com/avinashdm/gs-images/main/greencart/r1wxfortw5h12g7egx7k.png", category: "fruits-vegetables", unit: "1kg", stock: 100 },
  { name: "Wheat Flour 5kg", description: "Soft and fluffy rotis, Rich in nutrients", price: 230, originalPrice: 250, image: "https://raw.githubusercontent.com/avinashdm/gs-images/main/greencart/ooitbkcjcky0gkjmkatb.png", category: "pantry-staples", unit: "5kg", stock: 100 },
  { name: "Grapes 500g", description: "Fresh and juicy, Rich in antioxidants", price: 65, originalPrice: 70, image: "https://raw.githubusercontent.com/avinashdm/gs-images/main/greencart/jsmb7caaokhnyci2coga.png", category: "fruits-vegetables", unit: "500g", stock: 100 },
  { name: "Fanta 1.5L", description: "Sweet and fizzy", price: 65, originalPrice: 70, image: "https://raw.githubusercontent.com/avinashdm/gs-images/main/greencart/nexecd3mgyzrpeun1bee.png", category: "beverages", unit: "1.5L", stock: 100 },
  { name: "Paneer 200g", description: "Soft and fresh, Rich in protein", price: 85, originalPrice: 90, image: "https://raw.githubusercontent.com/avinashdm/gs-images/main/greencart/vihqr6wquv57byurvz46.png", category: "dairy-eggs", unit: "200g", stock: 100 },
  { name: "Mango 1 kg", description: "Sweet and flavorful, Rich in Vitamin A", price: 140, originalPrice: 150, image: "https://raw.githubusercontent.com/avinashdm/gs-images/main/greencart/nb1mpxuo4fdcik6ey5yj.png", category: "fruits-vegetables", unit: "1kg", stock: 100 },
  { name: "Tomato 1 kg", description: "Juicy and ripe, Rich in Vitamin C", price: 28, originalPrice: 30, image: "https://raw.githubusercontent.com/avinashdm/gs-images/main/greencart/kdbfytxisrjymgy0ubhk.png", category: "fruits-vegetables", unit: "1kg", stock: 100, isOrganic: true },
  { name: "Potato 500g", description: "Fresh and organic, Rich in carbohydrates", price: 35, originalPrice: 40, image: "https://raw.githubusercontent.com/avinashdm/gs-images/main/greencart/tzibj2ntsnbn4e0u5kwv.png", category: "fruits-vegetables", unit: "500g", stock: 100, isOrganic: true },
  { name: "Cheese 200g", description: "Creamy and delicious, Perfect for pizzas", price: 130, originalPrice: 140, image: "https://raw.githubusercontent.com/avinashdm/gs-images/main/greencart/gek3mmiig3lixlkpxks8.png", category: "dairy-eggs", unit: "200g", stock: 100 },
  { name: "Amul Milk 1L", description: "Fresh milk, Rich in calcium", price: 55, originalPrice: 60, image: "https://raw.githubusercontent.com/avinashdm/gs-images/main/greencart/ooamzy497lhsj2gjuwby.png", category: "dairy-eggs", unit: "1L", stock: 100 },
  { name: "Apple 1 kg", description: "Boosts immunity, Rich in fiber", price: 90, originalPrice: 100, image: "https://raw.githubusercontent.com/avinashdm/gs-images/main/greencart/pjt1y6xdo46tluemhf0o.png", category: "fruits-vegetables", unit: "1kg", stock: 100 },
];

async function main() {
  console.log("🌱 Seeding database...");

  // Create products
  for (const p of products) {
    await prisma.product.upsert({
      where: { id: p.name }, // won't match, will create
      create: { ...p, rating: 4.5, reviewCount: 12 },
      update: {},
    }).catch(async () => {
      await prisma.product.create({ data: { ...p, rating: 4.5, reviewCount: 12 } }).catch(() => {});
    });
  }
  console.log(`✅ Created ${products.length} products`);

  // Create admin user
  const adminHash = await bcrypt.hash(process.env.ADMIN_PASSWORD || "admin123", 10);
  await prisma.user.upsert({
    where: { email: process.env.ADMIN_EMAIL || "admin@example.com" },
    create: {
      name: "Admin",
      email: process.env.ADMIN_EMAIL || "admin@example.com",
      password: adminHash,
      phone: "+1234567890",
    },
    update: {},
  });
  console.log("✅ Admin user ready");

  // Create demo delivery partners
  const partnerHash = await bcrypt.hash("partner123", 10);
  await prisma.deliveryPartner.upsert({
    where: { email: "rahul@example.com" },
    create: { name: "Rahul", email: "rahul@example.com", password: partnerHash, phone: "987654321", vehicleType: "bike" },
    update: {},
  });
  await prisma.deliveryPartner.upsert({
    where: { email: "johndoe@example.com" },
    create: { name: "John Doe", email: "johndoe@example.com", password: partnerHash, phone: "987654321", vehicleType: "bike" },
    update: {},
  });
  console.log("✅ Delivery partners ready");

  console.log("🎉 Seeding complete!");
}

main().catch(console.error).finally(() => prisma.$disconnect());
