const bcrypt = require("bcryptjs");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function seed() {
  const company = await prisma.company.upsert({
    where: { slug: "gamasoft" },
    update: {},
    create: {
      name: "Gamasoft Real Estate",
      slug: "gamasoft",
      status: "active",
      phone: "+52 81 1234 5678",
      whatsappNumber: "+52 81 1234 5678",
    },
  });

  const passwordHash = await bcrypt.hash("Admin123!", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@gamasoft.com" },
    update: {
      name: "Admin Gamasoft",
      role: "admin",
      status: "active",
      companyId: company.id,
      passwordHash,
    },
    create: {
      name: "Admin Gamasoft",
      email: "admin@gamasoft.com",
      role: "admin",
      status: "active",
      companyId: company.id,
      passwordHash,
    },
  });

  const properties = [
    {
      title: "Casa panoramica en Valle",
      slug: "casa-panoramica-valle",
      price: 5900000,
      status: "disponible",
      operationType: "venta",
      propertyType: "casa",
      bedrooms: 3,
      bathrooms: 3,
      parking: 2,
      areaM2: 280,
      amenities: ["terraza", "alberca"],
      lat: 25.6538,
      lng: -100.3659,
      address: "Valle Oriente, MTY",
      whatsappNumber: "+52 81 1234 5678",
    },
    {
      title: "Depto. Loft Centro",
      slug: "depto-loft-centro",
      price: 2450000,
      status: "reservado",
      operationType: "venta",
      propertyType: "departamento",
      bedrooms: 1,
      bathrooms: 1,
      parking: 1,
      areaM2: 65,
      amenities: ["gym", "cowork"],
      lat: 25.6742,
      lng: -100.3096,
      address: "Distrito Tec, MTY",
      whatsappNumber: "+52 81 1234 5678",
    },
    {
      title: "Terreno Residencial",
      slug: "terreno-residencial",
      price: 1120000,
      status: "disponible",
      operationType: "venta",
      propertyType: "terreno",
      areaM2: 450,
      amenities: ["vistas", "privado"],
      lat: 25.7224,
      lng: -100.3768,
      address: "Cumbres Elite",
      whatsappNumber: "+52 81 1234 5678",
    },
  ];

  for (const property of properties) {
    await prisma.property.upsert({
      where: {
        companyId_slug: {
          companyId: company.id,
          slug: property.slug,
        },
      },
      update: {
        title: property.title,
        price: property.price,
        status: property.status,
        operationType: property.operationType,
        propertyType: property.propertyType,
        bedrooms: property.bedrooms ?? null,
        bathrooms: property.bathrooms ?? null,
        parking: property.parking ?? null,
        areaM2: property.areaM2 ?? null,
        amenities: property.amenities,
        lat: property.lat ?? null,
        lng: property.lng ?? null,
        address: property.address ?? null,
        whatsappNumber: property.whatsappNumber ?? null,
      },
      create: {
        companyId: company.id,
        ...property,
      },
    });
  }

  const existingClient = await prisma.client.findFirst({
    where: {
      email: "cliente@gamasoft.com",
      companyId: company.id,
    },
  });

  const client = existingClient
    ? await prisma.client.update({
        where: { id: existingClient.id },
        data: {
          name: "Cliente Demo",
          phone: "+52 81 5555 1111",
          leadStatus: "en_contacto",
        },
      })
    : await prisma.client.create({
        data: {
          name: "Cliente Demo",
          email: "cliente@gamasoft.com",
          phone: "+52 81 5555 1111",
          leadStatus: "en_contacto",
          companyId: company.id,
        },
      });

  const propertyForSale = await prisma.property.findFirst({
    where: { companyId: company.id },
    orderBy: { createdAt: "desc" },
  });

  if (propertyForSale) {
    await prisma.sale.create({
      data: {
        companyId: company.id,
        propertyId: propertyForSale.id,
        clientId: client.id,
        userId: admin.id,
        amount: propertyForSale.price,
        saleDate: new Date(),
        status: "pendiente",
      },
    });
  }

  console.log("Seed completado:");
  console.log("- Company:", company.slug);
  console.log("- Admin:", admin.email, "password: Admin123!");
}

seed()
  .catch((error) => {
    console.error("Seed error:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
