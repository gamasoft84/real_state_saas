"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

const statusOptions = ["disponible", "reservado", "vendido"] as const;
const operationOptions = ["venta", "renta"] as const;
const typeOptions = [
  "casa",
  "departamento",
  "terreno",
  "oficina",
  "local",
  "bodega",
] as const;

function formatNumberInput(value: string) {
  const digits = value.replace(/[^0-9]/g, "");
  if (!digits) {
    return "";
  }

  return new Intl.NumberFormat("es-MX").format(Number(digits));
}

function parseNumberInput(value: string) {
  const digits = value.replace(/[^0-9]/g, "");
  return digits ? Number(digits) : 0;
}

function getTodayInputValue() {
  const now = new Date();
  const offsetMs = now.getTimezoneOffset() * 60 * 1000;
  return new Date(now.getTime() - offsetMs).toISOString().slice(0, 10);
}

type UploadedImage = {
  url: string;
  publicId: string;
};

type ExistingImage = {
  id: string;
  url: string;
  publicId: string;
  isCover: boolean;
  order: number;
};

export function PropertyForm({
  cloudName,
  propertyId,
}: {
  cloudName: string | undefined;
  propertyId?: string;
}) {
  const router = useRouter();
  const isEdit = Boolean(propertyId);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [price, setPrice] = useState("");
  const [status, setStatus] = useState<(typeof statusOptions)[number]>(
    "disponible"
  );
  const [operationType, setOperationType] = useState<
    (typeof operationOptions)[number]
  >("venta");
  const [propertyType, setPropertyType] = useState<
    (typeof typeOptions)[number]
  >("casa");
  const [bedrooms, setBedrooms] = useState("");
  const [bathrooms, setBathrooms] = useState("");
  const [parking, setParking] = useState("");
  const [areaM2, setAreaM2] = useState("");
  const [amenities, setAmenities] = useState("");
  const [address, setAddress] = useState("");
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [publishedAt, setPublishedAt] = useState(getTodayInputValue());
  const [files, setFiles] = useState<File[]>([]);
  const [coverIndex, setCoverIndex] = useState(0);
  const [existingImages, setExistingImages] = useState<ExistingImage[]>([]);
  const [isDragActive, setIsDragActive] = useState(false);
  const maxImages = 10;

  const filePreviews = useMemo(
    () => files.map((file) => URL.createObjectURL(file)),
    [files]
  );

  function addFiles(nextFiles: File[]) {
    if (nextFiles.length === 0) {
      return;
    }

    setFiles((prev) => {
      const combined = [...prev, ...nextFiles].slice(0, maxImages);
      return combined;
    });
    setCoverIndex((prev) => (prev < 0 ? 0 : prev));
  }

  function removeFileAt(index: number) {
    setFiles((prev) => {
      const next = prev.filter((_, current) => current !== index);

      setCoverIndex((current) => {
        if (next.length === 0) {
          return 0;
        }
        if (index === current) {
          return Math.min(index, next.length - 1);
        }
        if (index < current) {
          return Math.max(0, current - 1);
        }
        return current;
      });

      return next;
    });
  }

  useEffect(() => {
    let isMounted = true;

    async function load() {
      if (!propertyId) {
        return;
      }

      setIsLoading(true);

      try {
        const response = await fetch(`/api/properties/${propertyId}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data?.error?.message ?? "No se pudo cargar");
        }

        if (!isMounted) {
          return;
        }

        setTitle(data.title ?? "");
        setSlug(data.slug ?? "");
        setPrice(data.price ? formatNumberInput(String(data.price)) : "");
        setStatus(data.status ?? "disponible");
        setOperationType(data.operationType ?? "venta");
        setPropertyType(data.propertyType ?? "casa");
        setBedrooms(data.bedrooms ? String(data.bedrooms) : "");
        setBathrooms(data.bathrooms ? String(data.bathrooms) : "");
        setParking(data.parking ? String(data.parking) : "");
        setAreaM2(data.areaM2 ? String(data.areaM2) : "");
        setAmenities(Array.isArray(data.amenities) ? data.amenities.join(", ") : "");
        setAddress(data.address ?? "");
        setLat(data.lat ? String(data.lat) : "");
        setLng(data.lng ? String(data.lng) : "");
        setWhatsappNumber(data.whatsappNumber ?? "");
        setPublishedAt(
          data.publishedAt
            ? new Date(data.publishedAt).toISOString().slice(0, 10)
            : ""
        );
        setExistingImages(data.images ?? []);
      } catch (err) {
        if (isMounted) {
          setError(err instanceof Error ? err.message : "Error inesperado");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    load();

    return () => {
      isMounted = false;
    };
  }, [propertyId]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!cloudName) {
      setError("Cloudinary no esta configurado.");
      return;
    }

    if (files.length + existingImages.length === 0) {
      setError("Debes subir al menos una imagen.");
      return;
    }

    if (files.length + existingImages.length > 10) {
      setError("Maximo 10 imagenes por propiedad.");
      return;
    }

    setIsSubmitting(true);

    try {
      const propertyPayload = {
        title,
        slug,
        price: parseNumberInput(price),
        status,
        operationType,
        propertyType,
        bedrooms: bedrooms ? Number(bedrooms) : undefined,
        bathrooms: bathrooms ? Number(bathrooms) : undefined,
        parking: parking ? Number(parking) : undefined,
        areaM2: areaM2 ? Number(areaM2) : undefined,
        amenities: amenities
          ? amenities.split(",").map((item) => item.trim())
          : [],
        address: address || undefined,
        lat: lat ? Number(lat) : undefined,
        lng: lng ? Number(lng) : undefined,
        whatsappNumber: whatsappNumber || undefined,
        publishedAt: publishedAt ? new Date(publishedAt).toISOString() : undefined,
      };

      const propertyResponse = await fetch(
        propertyId ? `/api/properties/${propertyId}` : "/api/properties",
        {
          method: propertyId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(propertyPayload),
        }
      );

      const propertyData = await propertyResponse.json();

      if (!propertyResponse.ok) {
        throw new Error(propertyData?.error?.message ?? "No se pudo crear");
      }

      const uploads = files.length
        ? await Promise.all(
            files.map(async (file) => {
          const signatureResponse = await fetch("/api/cloudinary/signature", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ folder: "properties" }),
          });

          const signatureData = await signatureResponse.json();

          if (!signatureResponse.ok) {
            throw new Error(
              signatureData?.error?.message ?? "No se pudo firmar"
            );
          }

          const formData = new FormData();
          formData.append("file", file);
          formData.append("api_key", signatureData.apiKey);
          formData.append("timestamp", signatureData.timestamp);
          formData.append("signature", signatureData.signature);
          formData.append("folder", signatureData.folder);

          const uploadResponse = await fetch(
            `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
            {
              method: "POST",
              body: formData,
            }
          );

          const uploadData = await uploadResponse.json();

          if (!uploadResponse.ok) {
            throw new Error(uploadData?.error?.message ?? "Upload fallido");
          }

          return {
            url: uploadData.secure_url as string,
            publicId: uploadData.public_id as string,
          };
            })
          )
        : [];

      if (uploads.length > 0) {
        const imagesPayload = {
          images: uploads.map((image, index) => ({
            ...image,
            isCover: existingImages.length === 0 && index === coverIndex,
            order: existingImages.length + index,
          })),
        };

        const imagesResponse = await fetch(
          `/api/properties/${propertyData.id}/images`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(imagesPayload),
          }
        );

        const imagesData = await imagesResponse.json();

        if (!imagesResponse.ok) {
          throw new Error(imagesData?.error?.message ?? "No se pudo guardar");
        }
      }

      router.push("/properties");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      className="rounded-3xl border border-slate-200/70 bg-white/90 p-6 shadow-sm"
      onSubmit={handleSubmit}
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">
            {isEdit ? "Editar propiedad" : "Nueva propiedad"}
          </h2>
          <p className="text-sm text-slate-500">
            Completa los datos principales.
          </p>
        </div>
        <button
          className="rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-700"
          type="submit"
          disabled={isSubmitting || isLoading}
        >
          {isSubmitting ? "Guardando..." : "Guardar"}
        </button>
      </div>

      {error ? (
        <p className="mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-600">
          {error}
        </p>
      ) : null}

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <label className="text-sm font-semibold text-slate-700">
          Titulo
          <input
            className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm focus:border-slate-400 focus:outline-none"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
          />
        </label>
        <label className="text-sm font-semibold text-slate-700">
          Slug
          <input
            className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm focus:border-slate-400 focus:outline-none"
            value={slug}
            onChange={(event) => setSlug(event.target.value)}
            required
          />
        </label>
        <label className="text-sm font-semibold text-slate-700">
          Precio
          <input
            className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm focus:border-slate-400 focus:outline-none"
            type="text"
            inputMode="numeric"
            value={price}
            onChange={(event) => setPrice(formatNumberInput(event.target.value))}
            required
          />
        </label>
        <label className="text-sm font-semibold text-slate-700">
          Estado
          <select
            className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm focus:border-slate-400 focus:outline-none"
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as (typeof statusOptions)[number])
            }
          >
            {statusOptions.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold text-slate-700">
          Operacion
          <select
            className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm focus:border-slate-400 focus:outline-none"
            value={operationType}
            onChange={(event) =>
              setOperationType(
                event.target.value as (typeof operationOptions)[number]
              )
            }
          >
            {operationOptions.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold text-slate-700">
          Tipo
          <select
            className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm focus:border-slate-400 focus:outline-none"
            value={propertyType}
            onChange={(event) =>
              setPropertyType(event.target.value as (typeof typeOptions)[number])
            }
          >
            {typeOptions.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold text-slate-700">
          Recamaras
          <input
            className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm focus:border-slate-400 focus:outline-none"
            type="number"
            value={bedrooms}
            onChange={(event) => setBedrooms(event.target.value)}
          />
        </label>
        <label className="text-sm font-semibold text-slate-700">
          Banos
          <input
            className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm focus:border-slate-400 focus:outline-none"
            type="number"
            value={bathrooms}
            onChange={(event) => setBathrooms(event.target.value)}
          />
        </label>
        <label className="text-sm font-semibold text-slate-700">
          Estacionamientos
          <input
            className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm focus:border-slate-400 focus:outline-none"
            type="number"
            value={parking}
            onChange={(event) => setParking(event.target.value)}
          />
        </label>
        <label className="text-sm font-semibold text-slate-700">
          Area m2
          <input
            className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm focus:border-slate-400 focus:outline-none"
            type="number"
            value={areaM2}
            onChange={(event) => setAreaM2(event.target.value)}
          />
        </label>
        <label className="text-sm font-semibold text-slate-700 md:col-span-2">
          Amenities (separadas por coma)
          <input
            className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm focus:border-slate-400 focus:outline-none"
            value={amenities}
            onChange={(event) => setAmenities(event.target.value)}
          />
        </label>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <label className="text-sm font-semibold text-slate-700 md:col-span-2">
          Direccion
          <input
            className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm focus:border-slate-400 focus:outline-none"
            value={address}
            onChange={(event) => setAddress(event.target.value)}
          />
        </label>
        <label className="text-sm font-semibold text-slate-700">
          Latitud
          <input
            className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm focus:border-slate-400 focus:outline-none"
            value={lat}
            onChange={(event) => setLat(event.target.value)}
          />
        </label>
        <label className="text-sm font-semibold text-slate-700">
          Longitud
          <input
            className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm focus:border-slate-400 focus:outline-none"
            value={lng}
            onChange={(event) => setLng(event.target.value)}
          />
        </label>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <label className="text-sm font-semibold text-slate-700">
          WhatsApp
          <input
            className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm focus:border-slate-400 focus:outline-none"
            value={whatsappNumber}
            onChange={(event) => setWhatsappNumber(event.target.value)}
          />
        </label>
        <label className="text-sm font-semibold text-slate-700">
          Fecha de publicacion
          <input
            className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm focus:border-slate-400 focus:outline-none"
            type="date"
            value={publishedAt}
            onChange={(event) => setPublishedAt(event.target.value)}
          />
        </label>
      </div>

      <div className="mt-6">
        <label className="text-sm font-semibold text-slate-700">
          Imagenes (max {maxImages})
        </label>
        <div
          className={`mt-2 rounded-3xl border-2 border-dashed px-6 py-10 text-center transition ${
            isDragActive
              ? "border-emerald-400 bg-emerald-50/70"
              : "border-slate-300 bg-slate-50"
          }`}
          onDragEnter={(event) => {
            event.preventDefault();
            event.stopPropagation();
            setIsDragActive(true);
          }}
          onDragOver={(event) => {
            event.preventDefault();
            event.stopPropagation();
            setIsDragActive(true);
          }}
          onDragLeave={(event) => {
            event.preventDefault();
            event.stopPropagation();
            setIsDragActive(false);
          }}
          onDrop={(event) => {
            event.preventDefault();
            event.stopPropagation();
            setIsDragActive(false);
            const dropped = Array.from(event.dataTransfer.files ?? []).filter(
              (file) => file.type.startsWith("image/")
            );
            addFiles(dropped);
          }}
        >
          <p className="text-base font-semibold text-slate-800">
            Arrastra y suelta imagenes aqui
          </p>
          <p className="mt-1 text-sm text-slate-600">
            o selecciona archivos desde tu equipo
          </p>
          <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Restantes: {Math.max(0, maxImages - existingImages.length - files.length)}
          </p>
          <input
            className="mt-5 w-full rounded-full border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700"
            type="file"
            accept="image/*"
            multiple
            onChange={(event) => {
              const selected = Array.from(event.target.files ?? []);
              addFiles(selected);
              event.currentTarget.value = "";
            }}
          />
        </div>

          {isLoading ? (
            <p className="mt-3 text-sm text-slate-500">Cargando imagenes...</p>
          ) : null}

          {existingImages.length > 0 ? (
            <div className="mt-4">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                Imagenes actuales
              </p>
              <div className="mt-3 grid gap-3 md:grid-cols-5">
                {existingImages.map((image) => (
                  <div
                    key={image.id}
                    className={`relative overflow-hidden rounded-2xl border ${
                      image.isCover ? "border-amber-500" : "border-slate-200"
                    }`}
                  >
                    <img
                      src={image.url}
                      alt={image.publicId}
                      className="h-24 w-full object-cover"
                    />
                    <div className="absolute inset-x-2 bottom-2 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        className="rounded-full bg-white/90 px-2 py-1 text-[10px] font-semibold uppercase text-slate-700"
                        onClick={async () => {
                          if (!propertyId) {
                            return;
                          }

                          const response = await fetch(
                            `/api/properties/${propertyId}/images`,
                            {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ publicId: image.publicId }),
                            }
                          );

                          if (response.ok) {
                            setExistingImages((prev) =>
                              prev.map((item) => ({
                                ...item,
                                isCover: item.publicId === image.publicId,
                              }))
                            );
                          }
                        }}
                      >
                        {image.isCover ? "Principal" : "Hacer principal"}
                      </button>
                      <button
                        type="button"
                        className="rounded-full bg-white/90 px-2 py-1 text-[10px] font-semibold uppercase text-rose-600"
                        onClick={async () => {
                          if (!propertyId) {
                            return;
                          }

                          const response = await fetch(
                            `/api/properties/${propertyId}/images`,
                            {
                              method: "DELETE",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ publicId: image.publicId }),
                            }
                          );

                          if (response.ok) {
                            setExistingImages((prev) =>
                              prev.filter(
                                (item) => item.publicId !== image.publicId
                              )
                            );
                          }
                        }}
                      >
                        Quitar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

        {filePreviews.length > 0 ? (
          <div className="mt-4 grid gap-3 md:grid-cols-5">
            {filePreviews.map((preview, index) => (
              <button
                key={preview}
                type="button"
                className={`relative overflow-hidden rounded-2xl border ${
                  coverIndex === index
                    ? "border-amber-500"
                    : "border-slate-200"
                }`}
                onClick={() => setCoverIndex(index)}
              >
                <button
                  type="button"
                  className="absolute right-2 top-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/90 text-rose-600"
                  aria-label="Quitar"
                  title="Quitar"
                  onClick={(event) => {
                    event.stopPropagation();
                    removeFileAt(index);
                  }}
                >
                  <svg
                    aria-hidden="true"
                    className="h-3.5 w-3.5"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <path
                      d="M9 3h6l1 2h4v2H4V5h4l1-2z"
                      fill="currentColor"
                    />
                    <path
                      d="M6 9v9a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V9"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                    <path
                      d="M10 12v6m4-6v6"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
                <img
                  src={preview}
                  alt={`Preview ${index + 1}`}
                  className="h-24 w-full object-cover"
                />
                <span className="absolute bottom-2 left-2 rounded-full bg-white/90 px-2 py-1 text-[10px] font-semibold uppercase text-slate-700">
                  {coverIndex === index ? "Principal" : "Secundaria"}
                </span>
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </form>
  );
}
