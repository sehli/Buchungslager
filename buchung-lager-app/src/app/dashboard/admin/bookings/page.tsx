import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { format } from "date-fns";
import { de } from "date-fns/locale";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatusBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { AdminBookingFilter } from "@/components/admin-booking-filter";

interface AdminBookingsPageProps {
  searchParams: Promise<{
    status?: string;
    category?: string;
  }>;
}

export default async function AdminBookingsPage({ searchParams }: AdminBookingsPageProps) {
  const session = await auth();

  if (session?.user?.role !== "ADMIN") {
    redirect("/dashboard");
  }

  const params = await searchParams;
  const { status, category } = params;

  const bookings = await prisma.booking.findMany({
    where: {
      ...(status && status !== "ALL" ? { status } : {}),
      ...(category && category !== "ALL"
        ? { material: { category } }
        : {}),
    },
    include: {
      material: true,
      user: {
        select: { id: true, name: true, email: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  // Statistics
  const stats = {
    total: bookings.length,
    requested: bookings.filter((b) => b.status === "REQUESTED").length,
    approved: bookings.filter((b) => b.status === "APPROVED").length,
    rejected: bookings.filter((b) => b.status === "REJECTED").length,
    cancelled: bookings.filter((b) => b.status === "CANCELLED").length,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Alle Buchungen</h1>
        <p className="text-gray-500 mt-1">
          Übersicht über alle Buchungen im System
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-gray-500">Gesamt</p>
            <p className="text-2xl font-bold">{stats.total}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-blue-600">Angefragt</p>
            <p className="text-2xl font-bold text-blue-600">{stats.requested}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-green-600">Genehmigt</p>
            <p className="text-2xl font-bold text-green-600">{stats.approved}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-red-600">Abgelehnt</p>
            <p className="text-2xl font-bold text-red-600">{stats.rejected}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-gray-500">Storniert</p>
            <p className="text-2xl font-bold text-gray-500">{stats.cancelled}</p>
          </CardContent>
        </Card>
      </div>

      {/* Filter */}
      <AdminBookingFilter />

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle>Buchungsliste</CardTitle>
          <CardDescription>
            {bookings.length} Buchung(en) gefunden
          </CardDescription>
        </CardHeader>
        <CardContent>
          {bookings.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              Keine Buchungen gefunden.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Material</TableHead>
                  <TableHead className="text-center">Anzahl</TableHead>
                  <TableHead>Benutzer</TableHead>
                  <TableHead>Zeitraum</TableHead>
                  <TableHead>Zweck</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Erstellt</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bookings.map((booking) => (
                  <TableRow key={booking.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{booking.material.name}</p>
                        <Badge variant="outline" className="text-xs mt-1">
                          {booking.material.category.replace("_", " ")}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell className="text-center font-medium">
                      {booking.quantity}x
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{booking.user.name}</p>
                        <p className="text-xs text-gray-500">
                          {booking.user.email}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {format(booking.startDate, "dd.MM.yyyy", { locale: de })}
                        <br />
                        <span className="text-gray-500">bis</span>
                        <br />
                        {format(booking.endDate, "dd.MM.yyyy", { locale: de })}
                      </div>
                    </TableCell>
                    <TableCell className="max-w-xs">
                      <p className="truncate">{booking.purpose}</p>
                      {booking.adminNotes && (
                        <p className="text-xs text-gray-500 truncate mt-1">
                          Admin: {booking.adminNotes}
                        </p>
                      )}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={booking.status} />
                    </TableCell>
                    <TableCell className="text-sm text-gray-500">
                      {format(booking.createdAt, "dd.MM.yyyy", { locale: de })}
                      <br />
                      {format(booking.createdAt, "HH:mm", { locale: de })} Uhr
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
