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
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Package, Plus } from "lucide-react";
import { CancelBookingButton } from "@/components/cancel-booking-button";

interface BookingsPageProps {
  searchParams: Promise<{ success?: string }>;
}

export default async function BookingsPage({ searchParams }: BookingsPageProps) {
  const session = await auth();
  const params = await searchParams;

  const bookings = await prisma.booking.findMany({
    where: { userId: session?.user?.id },
    include: {
      material: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Meine Buchungen</h1>
          <p className="text-gray-500 mt-1">
            Übersicht über alle Ihre Buchungsanfragen
          </p>
        </div>
        <Link href="/dashboard/materials">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Neue Buchung
          </Button>
        </Link>
      </div>

      {params.success && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-green-800">
            Ihre Buchungsanfrage wurde erfolgreich gesendet und wartet auf
            Genehmigung.
          </p>
        </div>
      )}

      {bookings.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Package className="h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900">
              Keine Buchungen vorhanden
            </h3>
            <p className="text-gray-500 mt-1 text-center">
              Sie haben noch keine Buchungen erstellt.
              <br />
              Stöbern Sie im Materialkatalog und erstellen Sie Ihre erste
              Buchung.
            </p>
            <Link href="/dashboard/materials" className="mt-4">
              <Button>Zum Materialkatalog</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Buchungsübersicht</CardTitle>
            <CardDescription>
              {bookings.length} Buchung(en) gefunden
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Material</TableHead>
                  <TableHead className="text-center">Anzahl</TableHead>
                  <TableHead>Zeitraum</TableHead>
                  <TableHead>Zweck</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Erstellt</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bookings.map((booking) => (
                  <TableRow key={booking.id}>
                    <TableCell className="font-medium">
                      {booking.material.name}
                    </TableCell>
                    <TableCell className="text-center">
                      {booking.quantity}x
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {format(booking.startDate, "dd.MM.yyyy", { locale: de })}
                        {" - "}
                        {format(booking.endDate, "dd.MM.yyyy", { locale: de })}
                      </div>
                    </TableCell>
                    <TableCell className="max-w-xs truncate">
                      {booking.purpose}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={booking.status} />
                    </TableCell>
                    <TableCell className="text-sm text-gray-500">
                      {format(booking.createdAt, "dd.MM.yyyy HH:mm", {
                        locale: de,
                      })}
                    </TableCell>
                    <TableCell>
                      {(booking.status === "REQUESTED" ||
                        booking.status === "APPROVED") && (
                        <CancelBookingButton bookingId={booking.id} />
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
