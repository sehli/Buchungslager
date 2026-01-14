import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { EditMaterialDialog } from "@/components/edit-material-dialog";
import { CreateMaterialDialog } from "@/components/create-material-dialog";
import { MaterialFilter } from "@/components/material-filter";

const categoryLabels: Record<string, string> = {
  ROBOTIK: "Robotik",
  SOLAR: "Solar",
  INDUSTRIE_4_0: "Industrie 4.0",
  SMART_HOME: "Smart Home",
  VR: "Virtual Reality",
  SONSTIGE: "Sonstige",
};

const statusLabels: Record<string, string> = {
  AVAILABLE: "Verfügbar",
  UNAVAILABLE: "Nicht verfügbar",
  MAINTENANCE: "Wartung",
};

const statusColors: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  AVAILABLE: "default",
  UNAVAILABLE: "destructive",
  MAINTENANCE: "secondary",
};

const categories = [
  { value: "ALL", label: "Alle Kategorien" },
  { value: "ROBOTIK", label: "Robotik" },
  { value: "SOLAR", label: "Solar" },
  { value: "INDUSTRIE_4_0", label: "Industrie 4.0" },
  { value: "SMART_HOME", label: "Smart Home" },
  { value: "VR", label: "Virtual Reality" },
  { value: "SONSTIGE", label: "Sonstige" },
];

interface AdminMaterialsPageProps {
  searchParams: Promise<{
    category?: string;
    search?: string;
    status?: string;
  }>;
}

export default async function AdminMaterialsPage({ searchParams }: AdminMaterialsPageProps) {
  const session = await auth();

  if (!session?.user || session.user.role !== "ADMIN") {
    redirect("/dashboard");
  }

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
      bookedQuantity,
      availableQuantity: Math.max(0, material.quantity - bookedQuantity),
    };
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Materialverwaltung</h1>
          <p className="text-gray-500 mt-1">
            Verwalten Sie den Bestand und Status aller Materialien
          </p>
        </div>
        <CreateMaterialDialog />
      </div>

      <MaterialFilter categories={categories} basePath="/dashboard/admin/materials" />

      <div className="bg-white rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Material</TableHead>
              <TableHead>Kategorie</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Standort</TableHead>
              <TableHead className="text-center">Bestand</TableHead>
              <TableHead className="text-center">Verfügbar</TableHead>
              <TableHead className="text-center">Gebucht</TableHead>
              <TableHead className="text-right">Aktionen</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {materialsWithAvailability.map((material) => (
              <TableRow key={material.id}>
                <TableCell>
                  <div>
                    <p className="font-medium">{material.name}</p>
                    {material.description && (
                      <p className="text-sm text-gray-500 truncate max-w-xs">
                        {material.description}
                      </p>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline">
                    {categoryLabels[material.category] || material.category}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={statusColors[material.status]}>
                    {statusLabels[material.status] || material.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-gray-500">
                  {material.location || "-"}
                </TableCell>
                <TableCell className="text-center font-medium">
                  {material.quantity}
                </TableCell>
                <TableCell className="text-center">
                  <span
                    className={
                      material.availableQuantity === 0
                        ? "text-red-600 font-medium"
                        : material.availableQuantity < material.quantity / 2
                        ? "text-yellow-600 font-medium"
                        : "text-green-600 font-medium"
                    }
                  >
                    {material.availableQuantity}
                  </span>
                </TableCell>
                <TableCell className="text-center text-gray-500">
                  {material.bookedQuantity}
                </TableCell>
                <TableCell className="text-right">
                  <EditMaterialDialog material={material} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
