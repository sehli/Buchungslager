import { prisma } from "@/lib/prisma";
import { MaterialCard } from "@/components/material-card";
import { MaterialFilter } from "@/components/material-filter";

interface MaterialsPageProps {
  searchParams: Promise<{
    category?: string;
    search?: string;
    status?: string;
  }>;
}

export default async function MaterialsPage({ searchParams }: MaterialsPageProps) {
  const params = await searchParams;
  const { category, search, status } = params;

  const materials = await prisma.material.findMany({
    where: {
      ...(category && category !== "ALL" ? { category } : {}),
      ...(status && status !== "ALL" ? { status } : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search } },
              { description: { contains: search } },
            ],
          }
        : {}),
    },
    include: {
      bookings: {
        where: {
          status: { in: ["REQUESTED", "APPROVED"] },
          endDate: { gte: new Date() },
        },
        select: {
          quantity: true,
        },
      },
    },
    orderBy: { name: "asc" },
  });

  // Calculate available quantity for each material
  const materialsWithAvailability = materials.map((material) => {
    const bookedQuantity = material.bookings.reduce(
      (sum, booking) => sum + booking.quantity,
      0
    );
    return {
      ...material,
      availableQuantity: Math.max(0, material.quantity - bookedQuantity),
    };
  });

  const categories = [
    { value: "ALL", label: "Alle Kategorien" },
    { value: "ROBOTIK", label: "Robotik" },
    { value: "SOLAR", label: "Solar" },
    { value: "INDUSTRIE_4_0", label: "Industrie 4.0" },
    { value: "SMART_HOME", label: "Smart Home" },
    { value: "VR", label: "Virtual Reality" },
    { value: "SONSTIGE", label: "Sonstige" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Materialkatalog</h1>
        <p className="text-gray-500 mt-1">
          Durchsuchen Sie verfügbare Geräte und erstellen Sie eine Buchung
        </p>
      </div>

      <MaterialFilter categories={categories} />

      {materialsWithAvailability.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500">
            Keine Materialien gefunden. Versuchen Sie andere Filterkriterien.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {materialsWithAvailability.map((material) => (
            <MaterialCard key={material.id} material={material} />
          ))}
        </div>
      )}
    </div>
  );
}
