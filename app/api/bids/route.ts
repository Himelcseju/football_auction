import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getIO } from "@/lib/socket-server";

export async function POST(request: NextRequest) {
  try {
    const { teamId, playerId, amount } = await request.json();

    // Validate bid
    const team = await prisma.team.findUnique({
      where: { id: teamId },
    });

    const player = await prisma.player.findUnique({
      where: { id: playerId },
      include: { bids: { orderBy: { amount: "desc" }, take: 1 } },
    });

    if (!team || !player) {
      return NextResponse.json(
        { error: "Team or player not found" },
        { status: 404 }
      );
    }

    if (player.status !== "IN_AUCTION") {
      return NextResponse.json(
        { error: "Player is not in auction" },
        { status: 400 }
      );
    }

    const highestBid = player.bids[0]?.amount || player.basePrice;
    if (amount <= highestBid) {
      return NextResponse.json(
        { error: `Bid must be higher than ${highestBid}` },
        { status: 400 }
      );
    }

    if (team.remainingBudget < amount) {
      return NextResponse.json(
        { error: "Insufficient budget" },
        { status: 400 }
      );
    }

    // Create bid
    const bid = await prisma.bid.create({
      data: {
        teamId,
        playerId,
        amount,
      },
      include: {
        team: {
          select: {
            id: true,
            name: true,
            ownerName: true,
          },
        },
        player: true,
      },
    });

    // Update player current bid
    await prisma.player.update({
      where: { id: playerId },
      data: { currentBid: amount },
    });

    // Reset timer to 30 seconds on new bid
    // Import dynamically to avoid circular dependency
    const statusModule = await import("../auction/status/route");
    if (statusModule.auctionState.isActive && statusModule.auctionState.currentPlayerId === playerId) {
      statusModule.auctionState.timer = 30;
      statusModule.auctionState.lastUpdate = Date.now();
    }

    // Broadcast to all clients
    try {
      const io = getIO();
      if (io) {
        // Format bid for broadcast
        const broadcastBid = {
          ...bid,
          createdAt: bid.createdAt.toISOString(),
        };
        
        io.emit("new-bid", {
          bid: broadcastBid,
          player: {
            ...player,
            currentBid: amount,
          },
        });
      }
    } catch (e) {
      console.error("Socket.IO not initialized:", e);
    }

    return NextResponse.json({ success: true, bid });
  } catch (error) {
    console.error("Error creating bid:", error);
    return NextResponse.json(
      { error: "Failed to create bid" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const playerId = searchParams.get("playerId");

  const bids = await prisma.bid.findMany({
    where: playerId ? { playerId: parseInt(playerId) } : undefined,
    include: {
      team: true,
      player: true,
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return NextResponse.json({ bids });
}

