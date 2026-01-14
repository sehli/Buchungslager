import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Package, CalendarCheck, Clock, CheckCircle } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function DashboardPage() {
  const session = await auth();
  const isAdmin = session?.user?.role === "ADMIN";

  // Fetch statistics
  const [materialsCount, userBookings, pendingApprovals, recentMaterials] =
    await Promise.all([
      prisma.material.count({
        where: { status: "AVAILABLE" },
      }),
      prisma.booking.count({
        where: isAdmin ? {} : { userId: session?.user?.id },
      }),
      prisma.booking.count({
        where: { status: "REQUESTED" },
      }),
      prisma.material.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        where: { status: "AVAILABLE" },
      }),
    ]);

  const stats = [
    {
      title: "Verfügbare Materialien",
      value: materialsCount,
      icon: Package,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      title: isAdmin ? "Alle Buchungen" : "Meine Buchungen",
      value: userBookings,
      icon: CalendarCheck,
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    ...(isAdmin
      ? [
          {
            title: "Offene Genehmigungen",
            value: pendingApprovals,
            icon: Clock,
            color: "text-orange-600",
            bgColor: "bg-orange-100",
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Willkommen, {session?.user?.name}!
        </h1>
        <p className="text-gray-500 mt-1">
          {isAdmin
            ? "Hier ist Ihre Übersicht für das Digital.Point Hildesheim"
            : "Buchen Sie Geräte und verwalten Sie Ihre Reservierungen"}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
                <div>
                  <p className="text-sm text-gray-500">{stat.title}</p>
                  <p className="text-2xl font-bold">{stat.value}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Materials */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Verfügbare Materialien</CardTitle>
            <CardDescription>
              Schneller Zugriff auf verfügbare Geräte
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentMaterials.map((material) => (
                <Link
                  key={material.id}
                  href={`/dashboard/materials/${material.id}`}
                  className="flex items-center justify-between p-3 rounded-lg border hover:bg-gray-50 transition-colors"
                >
                  <div>
                    <p className="font-medium text-sm">{material.name}</p>
                    <p className="text-xs text-gray-500">{material.location}</p>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {material.category.replace("_", " ")}
                  </Badge>
                </Link>
              ))}
            </div>
            <Link href="/dashboard/materials">
              <Button variant="outline" className="w-full mt-4">
                Alle Materialien ansehen
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Quick Actions Card */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Schnellaktionen</CardTitle>
            <CardDescription>Häufig verwendete Funktionen</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link href="/dashboard/materials">
              <Button className="w-full justify-start" variant="outline">
                <Package className="h-4 w-4 mr-2" />
                Neue Buchung erstellen
              </Button>
            </Link>
            <Link href="/dashboard/bookings">
              <Button className="w-full justify-start" variant="outline">
                <CalendarCheck className="h-4 w-4 mr-2" />
                Meine Buchungen ansehen
              </Button>
            </Link>
            {isAdmin && (
              <Link href="/dashboard/admin/approvals">
                <Button className="w-full justify-start" variant="outline">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Genehmigungen bearbeiten
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
