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
import { Badge } from "@/components/ui/badge";
import { ApprovalActions } from "@/components/approval-actions";
import { ClipboardCheck } from "lucide-react";

export default async function ApprovalsPage() {
  const session = await auth();

  if (session?.user?.role !== "ADMIN") {
    redirect("/dashboard");
  }

  const pendingBookings = await prisma.booking.findMany({
    where: { status: "REQUESTED" },
    include: {
      material: true,
      user: {
        select: { id: true, name: true, email: true },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Genehmigungen</h1>
        <p className="text-gray-500 mt-1">
          Prüfen und genehmigen Sie offene Buchungsanfragen
        </p>
      </div>

      {pendingBookings.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <ClipboardCheck className="h-12 w-12 text-green-500 mb-4" />
            <h3 className="text-lg font-medium text-gray-900">
              Keine offenen Anfragen
            </h3>
            <p className="text-gray-500 mt-1">
              Alle Buchungsanfragen wurden bearbeitet.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            {pendingBookings.length} offene Anfrage(n)
          </p>

          {pendingBookings.map((booking) => (
            <Card key={booking.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">
                      {booking.material.name}
                    </CardTitle>
                    <CardDescription>
                      Angefragt von {booking.user.name} ({booking.user.email})
                    </CardDescription>
                  </div>
                  <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                    Ausstehend
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <div>
                    <p className="text-sm text-gray-500">Anzahl</p>
                    <p className="font-medium text-lg">{booking.quantity} Stück</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Zeitraum</p>
                    <p className="font-medium">
                      {format(booking.startDate, "PPP", { locale: de })} -{" "}
                      {format(booking.endDate, "PPP", { locale: de })}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Kategorie / Standort</p>
                    <p className="font-medium">
                      {booking.material.category.replace("_", " ")} /{" "}
                      {booking.material.location || "Nicht angegeben"}
                    </p>
                  </div>
                  <div className="md:col-span-2">
                    <p className="text-sm text-gray-500">Verwendungszweck</p>
                    <p className="font-medium">{booking.purpose}</p>
                  </div>
                  {booking.notes && (
                    <div className="md:col-span-2">
                      <p className="text-sm text-gray-500">Anmerkungen</p>
                      <p className="font-medium">{booking.notes}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-sm text-gray-500">Angefragt am</p>
                    <p className="font-medium">
                      {format(booking.createdAt, "PPP 'um' HH:mm 'Uhr'", {
                        locale: de,
                      })}
                    </p>
                  </div>
                </div>

                <ApprovalActions bookingId={booking.id} />
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
