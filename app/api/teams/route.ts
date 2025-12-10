import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const teamId = searchParams.get("id");

    if (teamId) {
      const team = await prisma.team.findUnique({
        where: { id: parseInt(teamId) },
        include: {
          players: {
            where: { status: "SOLD" },
          },
        },
      });
      return NextResponse.json({ team });
    }

    const teams = await prisma.team.findMany({
      include: {
        players: {
          where: { status: "SOLD" },
        },
        _count: {
          select: { players: true },
        },
      },
    });

    return NextResponse.json({ teams });
  } catch (error) {
    console.error("Error fetching teams:", error);
    return NextResponse.json(
      { error: "Failed to fetch teams", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    const team = await prisma.team.create({
      data: {
        name: data.name,
        ownerName: data.ownerName,
        logo: data.logo,
        budget: data.budget || 100.0,
        remainingBudget: data.budget || 100.0,
      },
    });

    return NextResponse.json({ team });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create team" },
      { status: 500 }
    );
  }
}

