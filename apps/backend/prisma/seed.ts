import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const FOODS = [
  {
    name: "Куряча грудка (варена)",
    caloriesPer100g: 165,
    proteinPer100g: 31,
    fatPer100g: 3.6,
    carbsPer100g: 0,
  },
  {
    name: "Рис варений",
    caloriesPer100g: 130,
    proteinPer100g: 2.7,
    fatPer100g: 0.3,
    carbsPer100g: 28,
  },
  {
    name: "Овочевий салат",
    caloriesPer100g: 60,
    proteinPer100g: 2,
    fatPer100g: 3,
    carbsPer100g: 6,
  },
  {
    name: "Гречка варена",
    caloriesPer100g: 110,
    proteinPer100g: 4,
    fatPer100g: 1.1,
    carbsPer100g: 21,
  },
  {
    name: "Яйце куряче (1 шт)",
    servingSizeG: 55,
    caloriesPer100g: 155,
    proteinPer100g: 13,
    fatPer100g: 11,
    carbsPer100g: 1.1,
  },
  {
    name: "Банан",
    caloriesPer100g: 89,
    proteinPer100g: 1.1,
    fatPer100g: 0.3,
    carbsPer100g: 23,
  },
  {
    name: "Сир кисломолочний 5%",
    caloriesPer100g: 121,
    proteinPer100g: 17,
    fatPer100g: 5,
    carbsPer100g: 1.8,
  },
  {
    name: "Лосось запечений",
    caloriesPer100g: 206,
    proteinPer100g: 22,
    fatPer100g: 13,
    carbsPer100g: 0,
  },
  {
    name: "Вівсянка на воді",
    caloriesPer100g: 88,
    proteinPer100g: 3,
    fatPer100g: 1.7,
    carbsPer100g: 15,
  },
  {
    name: "Авокадо",
    caloriesPer100g: 160,
    proteinPer100g: 2,
    fatPer100g: 15,
    carbsPer100g: 9,
  },
];

async function main() {
  for (const f of FOODS) {
    await prisma.food.upsert({
      where: { id: idFor(f.name) },
      update: {},
      create: {
        id: idFor(f.name),
        name: f.name,
        source: "usda",
        servingSizeG: f.servingSizeG ?? 100,
        caloriesPer100g: f.caloriesPer100g,
        proteinPer100g: f.proteinPer100g,
        fatPer100g: f.fatPer100g,
        carbsPer100g: f.carbsPer100g,
      },
    });
  }
  console.log(`Seeded ${FOODS.length} foods`);
}

function idFor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return `00000000-0000-4000-8000-0000${hash.toString(16).padStart(8, "0")}`;
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
