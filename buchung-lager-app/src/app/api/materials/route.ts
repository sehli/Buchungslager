import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Nicht authentifiziert" },
        { status: 401 }
      );
    }

    const materials = await prisma.material.findMany({
      include: {
        bookings: {
          where: {
            status: { in: ["REQUESTED", "APPROVED"] },
            endDate: { gte: new Date() },
          },
          select: {
            quantity: true,
            startDate: true,
            endDate: true,
          },
        },
      },
      orderBy: { name: "asc" },
    });

    return NextResponse.json(materials);
  } catch (error) {
    console.error("Error fetching materials:", error);
    return NextResponse.json(
      { error: "Interner Serverfehler" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();

    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Keine Berechtigung" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { name, description, category, status, location, quantity } = body;

    if (!name || !category) {
      return NextResponse.json(
        { error: "Name und Kategorie sind Pflichtfelder" },
        { status: 400 }
      );
    }

    const material = await prisma.material.create({
      data: {
        name,
        description: description || null,
        category,
        status: status || "AVAILABLE",
        location: location || null,
        quantity: quantity || 1,
      },
    });

    return NextResponse.json(material, { status: 201 });
  } catch (error) {
    console.error("Error creating material:", error);
    return NextResponse.json(
      { error: "Interner Serverfehler" },
      { status: 500 }
    );
  }
}
