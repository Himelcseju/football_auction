import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getIO } from "@/lib/socket-server";
import { auctionState } from "../status/route";

export async function POST(request: NextRequest) {
  try {
    const { playerId, teamId, price } = await request.json();

    const player = await prisma.player.findUnique({
      where: { id: playerId },
      include: { bids: { orderBy: { amount: "desc" }, take: 1 } },
    });

    if (!player) {
      return NextResponse.json({ error: "Player not found" }, { status: 404 });
    }

    const winningTeamId = teamId || player.bids[0]?.teamId;
    if (!winningTeamId) {
      return NextResponse.json(
        { error: "No winning bid found" },
        { status: 400 }
      );
    }

    const finalPrice = price || player.bids[0]?.amount || player.basePrice;

    // Update player
    await prisma.player.update({
      where: { id: playerId },
      data: {
        status: "SOLD",
        soldToTeamId: winningTeamId,
        soldPrice: finalPrice,
      },
    });

    // Update team budget
    const team = await prisma.team.findUnique({
      where: { id: winningTeamId },
    });

    if (team) {
      await prisma.team.update({
        where: { id: winningTeamId },
        data: {
          remainingBudget: team.remainingBudget - finalPrice,
          currentPlayers: team.currentPlayers + 1,
        },
      });
    }

    // Broadcast sale
    try {
      const io = getIO();
      io.emit("player-sold", {
        player: {
          ...player,
          status: "SOLD",
          soldToTeamId: winningTeamId,
          soldPrice: finalPrice,
        },
        teamId: winningTeamId,
      });
    } catch (e) {
      console.error("Socket.IO not initialized:", e);
    }

    // Reset auction state
    auctionState.currentPlayerId = null;
    auctionState.timer = 0;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error selling player:", error);
    return NextResponse.json(
      { error: "Failed to sell player" },
      { status: 500 }
    );
  }
}

