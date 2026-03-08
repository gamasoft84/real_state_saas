import { z } from "zod";

const toNumber = (value: unknown) => {
  if (value === null || value === undefined || value === "") {
    return undefined;
  }

  const parsed = Number(value);
  return Number.isNaN(parsed) ? value : parsed;
};

const toDate = (value: unknown) => {
  if (value === null || value === undefined || value === "") {
    return undefined;
  }

  if (value instanceof Date) {
    return value;
  }

  const parsed = new Date(value as string);
  return Number.isNaN(parsed.getTime()) ? value : parsed;
};

const userRole = z.enum(["superadmin", "admin", "agent", "viewer"]);
const propertyStatus = z.enum(["disponible", "reservado", "vendido"]);
const operationType = z.enum(["venta", "renta"]);
const propertyType = z.enum([
  "casa",
  "departamento",
  "terreno",
  "oficina",
  "local",
  "bodega",
]);
const leadStatus = z.enum(["nuevo", "en_contacto", "calificado", "cerrado"]);
const saleStatus = z.enum(["pendiente", "completada", "cancelada"]);

const optionalNumber = z.preprocess(toNumber, z.number().finite().optional());
const requiredNumber = z.preprocess(toNumber, z.number().finite());
const optionalDate = z.preprocess(toDate, z.date().optional());

export const propertyCreateSchema = z.object({
  title: z.string().min(1),
  slug: z.string().min(1),
  price: requiredNumber,
  status: propertyStatus,
  operationType,
  propertyType,
  bedrooms: optionalNumber,
  bathrooms: optionalNumber,
  parking: optionalNumber,
  areaM2: optionalNumber,
  amenities: z.array(z.string()).optional().default([]),
  lat: optionalNumber,
  lng: optionalNumber,
  address: z.string().optional().nullable(),
  whatsappNumber: z.string().optional().nullable(),
  publishedAt: optionalDate,
});

export const propertyUpdateSchema = propertyCreateSchema.partial();

export const clientCreateSchema = z.object({
  name: z.string().min(1),
  email: z.string().email().optional().nullable(),
  phone: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  leadStatus: leadStatus.optional().default("nuevo"),
});

export const clientUpdateSchema = clientCreateSchema.partial();

export const saleCreateSchema = z.object({
  propertyId: z.string().min(1),
  clientId: z.string().min(1),
  userId: z.string().min(1),
  amount: requiredNumber,
  saleDate: optionalDate,
  status: saleStatus.optional().default("pendiente"),
});

export const saleUpdateSchema = z.object({
  amount: optionalNumber,
  saleDate: optionalDate,
  status: saleStatus.optional(),
});

export const propertyImagesSchema = z.object({
  images: z
    .array(
      z.object({
        url: z.string().url(),
        publicId: z.string().min(1),
        order: z.number().int().optional(),
        isCover: z.boolean().optional(),
      })
    )
    .min(1),
});

export const userRoleSchema = userRole;
