import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");

    const players = await prisma.player.findMany({
      where: status ? { status: status as any } : undefined,
      include: {
        soldToTeam: true,
        bids: {
          include: { team: true },
          orderBy: { amount: "desc" },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ players });
  } catch (error) {
    console.error("Error fetching players:", error);
    return NextResponse.json(
      { error: "Failed to fetch players", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    const player = await prisma.player.create({
      data: {
        name: data.name,
        age: data.age,
        country: data.country,
        role: data.role,
        basePrice: data.basePrice,
        profilePic: data.profilePic,
        stats: data.stats ? JSON.stringify(data.stats) : null,
      },
    });

    return NextResponse.json({ player });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create player" },
      { status: 500 }
    );
  }
}

