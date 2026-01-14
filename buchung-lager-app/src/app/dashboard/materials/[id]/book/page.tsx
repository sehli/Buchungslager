import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { BookingWizard } from "@/components/booking-wizard";

interface BookPageProps {
  params: Promise<{ id: string }>;
}

export default async function BookPage({ params }: BookPageProps) {
  const { id } = await params;

  const material = await prisma.material.findUnique({
    where: { id },
  });

  if (!material) {
    notFound();
  }

  // Get existing bookings for this material
  const existingBookings = await prisma.booking.findMany({
    where: {
      materialId: id,
      status: { in: ["REQUESTED", "APPROVED"] },
      endDate: { gte: new Date() },
    },
    select: {
      startDate: true,
      endDate: true,
      status: true,
      quantity: true,
    },
  });

  // Calculate current available quantity
  const bookedQuantity = existingBookings.reduce(
    (sum, booking) => sum + booking.quantity,
    0
  );
  const availableQuantity = Math.max(0, material.quantity - bookedQuantity);

  return (
    <div className="max-w-2xl mx-auto">
      <BookingWizard
        material={{
          ...material,
          availableQuantity,
        }}
        existingBookings={existingBookings.map(b => ({
          startDate: b.startDate.toISOString(),
          endDate: b.endDate.toISOString(),
          status: b.status,
          quantity: b.quantity,
        }))}
      />
    </div>
  );
}
