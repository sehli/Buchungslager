import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Nicht authentifiziert" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { materialId, startDate, endDate, quantity = 1, purpose, notes } = body;

    // Validate required fields
    if (!materialId || !startDate || !endDate || !purpose) {
      return NextResponse.json(
        { error: "Alle Pflichtfelder müssen ausgefüllt sein" },
        { status: 400 }
      );
    }

    // Validate quantity
    if (quantity < 1) {
      return NextResponse.json(
        { error: "Die Anzahl muss mindestens 1 sein" },
        { status: 400 }
      );
    }

    // Check if material exists
    const material = await prisma.material.findUnique({
      where: { id: materialId },
    });

    if (!material) {
      return NextResponse.json(
        { error: "Material nicht gefunden" },
        { status: 404 }
      );
    }

    // Check available quantity in the requested period
    const overlappingBookings = await prisma.booking.findMany({
      where: {
        materialId,
        status: { in: ["REQUESTED", "APPROVED"] },
        startDate: { lte: new Date(endDate) },
        endDate: { gte: new Date(startDate) },
      },
      select: {
        quantity: true,
      },
    });

    const bookedQuantity = overlappingBookings.reduce(
      (sum, booking) => sum + booking.quantity,
      0
    );
    const availableQuantity = material.quantity - bookedQuantity;

    if (quantity > availableQuantity) {
      return NextResponse.json(
        {
          error: `Nicht genügend Exemplare verfügbar. Angefordert: ${quantity}, Verfügbar: ${availableQuantity}`
        },
        { status: 409 }
      );
    }

    // Create booking
    const booking = await prisma.booking.create({
      data: {
        userId: session.user.id,
        materialId,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        quantity,
        purpose,
        notes: notes || null,
        status: "REQUESTED",
      },
    });

    return NextResponse.json(booking, { status: 201 });
  } catch (error) {
    console.error("Error creating booking:", error);
    return NextResponse.json(
      { error: "Interner Serverfehler" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Nicht authentifiziert" },
        { status: 401 }
      );
    }

    const isAdmin = session.user.role === "ADMIN";

    const bookings = await prisma.booking.findMany({
      where: isAdmin ? {} : { userId: session.user.id },
      include: {
        material: true,
        user: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(bookings);
  } catch (error) {
    console.error("Error fetching bookings:", error);
    return NextResponse.json(
      { error: "Interner Serverfehler" },
      { status: 500 }
    );
  }
}
