import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Create teams
  const teams = await Promise.all([
    prisma.team.create({
      data: {
        name: "Mumbai Warriors",
        ownerName: "Shah Rukh Khan",
        budget: 100.0,
        remainingBudget: 100.0,
      },
    }),
    prisma.team.create({
      data: {
        name: "Delhi Dynamos",
        ownerName: "Amitabh Bachchan",
        budget: 100.0,
        remainingBudget: 100.0,
      },
    }),
    prisma.team.create({
      data: {
        name: "Bangalore Blasters",
        ownerName: "Virat Kohli",
        budget: 100.0,
        remainingBudget: 100.0,
      },
    }),
    prisma.team.create({
      data: {
        name: "Chennai Champions",
        ownerName: "MS Dhoni",
        budget: 100.0,
        remainingBudget: 100.0,
      },
    }),
  ]);

  console.log(`Created ${teams.length} teams`);

  // Create players
  const players = [
    {
      name: "Lionel Messi",
      age: 36,
      country: "Argentina",
      role: "Forward",
      basePrice: 15.0,
      stats: JSON.stringify({ goals: 800, assists: 350 }),
    },
    {
      name: "Cristiano Ronaldo",
      age: 39,
      country: "Portugal",
      role: "Forward",
      basePrice: 14.0,
      stats: JSON.stringify({ goals: 850, assists: 250 }),
    },
    {
      name: "Kylian Mbappé",
      age: 25,
      country: "France",
      role: "Forward",
      basePrice: 12.0,
      stats: JSON.stringify({ goals: 250, assists: 120 }),
    },
    {
      name: "Erling Haaland",
      age: 24,
      country: "Norway",
      role: "Forward",
      basePrice: 11.0,
      stats: JSON.stringify({ goals: 200, assists: 50 }),
    },
    {
      name: "Kevin De Bruyne",
      age: 33,
      country: "Belgium",
      role: "Midfielder",
      basePrice: 10.0,
      stats: JSON.stringify({ goals: 150, assists: 200 }),
    },
    {
      name: "Luka Modrić",
      age: 38,
      country: "Croatia",
      role: "Midfielder",
      basePrice: 9.0,
      stats: JSON.stringify({ goals: 100, assists: 150 }),
    },
    {
      name: "Virgil van Dijk",
      age: 32,
      country: "Netherlands",
      role: "Defender",
      basePrice: 8.0,
      stats: JSON.stringify({ cleanSheets: 150 }),
    },
    {
      name: "Manuel Neuer",
      age: 38,
      country: "Germany",
      role: "Goalkeeper",
      basePrice: 7.0,
      stats: JSON.stringify({ cleanSheets: 300 }),
    },
    {
      name: "Mohamed Salah",
      age: 32,
      country: "Egypt",
      role: "Forward",
      basePrice: 10.5,
      stats: JSON.stringify({ goals: 300, assists: 150 }),
    },
    {
      name: "Harry Kane",
      age: 31,
      country: "England",
      role: "Forward",
      basePrice: 9.5,
      stats: JSON.stringify({ goals: 350, assists: 80 }),
    },
    {
      name: "Neymar Jr",
      age: 32,
      country: "Brazil",
      role: "Forward",
      basePrice: 11.5,
      stats: JSON.stringify({ goals: 400, assists: 250 }),
    },
    {
      name: "Karim Benzema",
      age: 36,
      country: "France",
      role: "Forward",
      basePrice: 9.0,
      stats: JSON.stringify({ goals: 450, assists: 150 }),
    },
    {
      name: "Robert Lewandowski",
      age: 35,
      country: "Poland",
      role: "Forward",
      basePrice: 10.0,
      stats: JSON.stringify({ goals: 600, assists: 150 }),
    },
    {
      name: "Sadio Mané",
      age: 32,
      country: "Senegal",
      role: "Forward",
      basePrice: 8.5,
      stats: JSON.stringify({ goals: 250, assists: 120 }),
    },
    {
      name: "Joshua Kimmich",
      age: 29,
      country: "Germany",
      role: "Midfielder",
      basePrice: 8.0,
      stats: JSON.stringify({ goals: 50, assists: 100 }),
    },
  ];

  const createdPlayers = await Promise.all(
    players.map((player) =>
      prisma.player.create({
        data: player,
      })
    )
  );

  console.log(`Created ${createdPlayers.length} players`);
  console.log("Seeding completed!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

