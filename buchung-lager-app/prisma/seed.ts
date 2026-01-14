import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Hash passwords
  const adminPassword = await bcrypt.hash("admin123", 10);
  const userPassword = await bcrypt.hash("user123", 10);

  // Create Admin User
  const admin = await prisma.user.upsert({
    where: { email: "admin@hildesheim.de" },
    update: {},
    create: {
      email: "admin@hildesheim.de",
      name: "Administrator",
      password: adminPassword,
      role: "ADMIN",
    },
  });
  console.log("✅ Admin user created:", admin.email);

  // Create Regular User
  const user = await prisma.user.upsert({
    where: { email: "user@hildesheim.de" },
    update: {},
    create: {
      email: "user@hildesheim.de",
      name: "Max Mustermann",
      password: userPassword,
      role: "USER",
    },
  });
  console.log("✅ Regular user created:", user.email);

  // Create Materials
  const materials = [
    // Robotik
    {
      name: "LEGO Mindstorms EV3",
      description: "Programmierbarer Roboter-Baukasten für Bildungszwecke",
      category: "ROBOTIK",
      status: "AVAILABLE",
      location: "Regal A1",
      quantity: 8,
    },
    {
      name: "Arduino Starter Kit",
      description: "Elektronik-Lernset mit Arduino Uno und Komponenten",
      category: "ROBOTIK",
      status: "AVAILABLE",
      location: "Regal A2",
      quantity: 12,
    },
    {
      name: "Raspberry Pi 4 Set",
      description: "Einplatinencomputer mit Zubehör für Projekte",
      category: "ROBOTIK",
      status: "MAINTENANCE",
      location: "Regal A3",
      quantity: 6,
    },
    // Solar
    {
      name: "Solar-Experimentierkasten",
      description: "Lernset für Solarenergie mit Solarzellen und Motoren",
      category: "SOLAR",
      status: "AVAILABLE",
      location: "Regal B1",
      quantity: 10,
    },
    {
      name: "Photovoltaik-Demonstrator",
      description: "Demonstrationsmodell einer Photovoltaikanlage",
      category: "SOLAR",
      status: "AVAILABLE",
      location: "Regal B2",
      quantity: 3,
    },
    // Industrie 4.0
    {
      name: "Fischertechnik Fabriksimulation",
      description: "Modell einer automatisierten Produktionslinie",
      category: "INDUSTRIE_4_0",
      status: "AVAILABLE",
      location: "Regal C1",
      quantity: 4,
    },
    {
      name: "SPS-Trainingskoffer",
      description: "Siemens LOGO! Steuerung mit Übungsaufgaben",
      category: "INDUSTRIE_4_0",
      status: "UNAVAILABLE",
      location: "Regal C2",
      quantity: 5,
    },
    // Smart Home
    {
      name: "Smart Home Starter Kit",
      description: "Einführungsset mit Sensoren, Aktoren und Hub",
      category: "SMART_HOME",
      status: "AVAILABLE",
      location: "Regal D1",
      quantity: 6,
    },
    {
      name: "KNX Demonstrationsboard",
      description: "Professionelles KNX-Schulungsboard",
      category: "SMART_HOME",
      status: "AVAILABLE",
      location: "Regal D2",
      quantity: 2,
    },
    // VR
    {
      name: "Meta Quest 3",
      description: "Standalone VR-Headset für immersive Erlebnisse",
      category: "VR",
      status: "AVAILABLE",
      location: "Regal E1",
      quantity: 5,
    },
    {
      name: "HTC Vive Pro",
      description: "High-End VR-System mit Basisstationen",
      category: "VR",
      status: "AVAILABLE",
      location: "Regal E2",
      quantity: 2,
    },
    {
      name: "VR-Entwickler-PC",
      description: "Leistungsstarker PC für VR-Anwendungen",
      category: "VR",
      status: "AVAILABLE",
      location: "Arbeitsplatz 1",
      quantity: 3,
    },
    // Sonstige
    {
      name: "3D-Drucker Prusa MK4",
      description: "FDM 3D-Drucker für Prototyping",
      category: "SONSTIGE",
      status: "AVAILABLE",
      location: "Werkstatt",
      quantity: 2,
    },
    {
      name: "Lasercutter",
      description: "CO2-Laserschneider für Holz und Acryl",
      category: "SONSTIGE",
      status: "MAINTENANCE",
      location: "Werkstatt",
      quantity: 1,
    },
  ];

  for (const material of materials) {
    const id = material.name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
    await prisma.material.upsert({
      where: { id },
      update: material,
      create: {
        id,
        ...material,
      },
    });
  }
  console.log(`✅ ${materials.length} materials created`);

  // Create sample bookings
  const sampleMaterial = await prisma.material.findFirst({
    where: { category: "VR" },
  });

  if (sampleMaterial) {
    const existingBooking = await prisma.booking.findFirst({
      where: {
        userId: user.id,
        materialId: sampleMaterial.id
      }
    });

    if (!existingBooking) {
      await prisma.booking.create({
        data: {
          userId: user.id,
          materialId: sampleMaterial.id,
          startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          endDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
          purpose: "VR-Workshop für Schüler",
          notes: "Benötige auch den VR-Entwickler-PC",
          status: "REQUESTED",
        },
      });
      console.log("✅ Sample booking created");
    }
  }

  console.log("🎉 Database seeding completed!");
}

main()
  .catch((e) => {
    console.error("Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
