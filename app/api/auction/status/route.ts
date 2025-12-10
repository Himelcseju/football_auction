import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getIO } from "@/lib/socket-server";

let auctionState = {
  isActive: false,
  currentPlayerId: null as number | null,
  timer: 0,
  timerInterval: null as NodeJS.Timeout | null,
  lastUpdate: Date.now(),
};

// Timer countdown function
function startTimer() {
  if (auctionState.timerInterval) {
    clearInterval(auctionState.timerInterval);
  }

  auctionState.timerInterval = setInterval(async () => {
    auctionState.timer = Math.max(0, auctionState.timer - 1);
    auctionState.lastUpdate = Date.now();

    // Broadcast timer update
    try {
      const io = getIO();
      if (io) {
        io.emit("timer-update", { timer: auctionState.timer });
      }
    } catch (e) {
      // Socket not initialized
    }

    // Auto-sell when timer hits 0
    if (auctionState.timer === 0 && auctionState.currentPlayerId) {
      await autoSellPlayer();
    }
  }, 1000);
}

async function autoSellPlayer() {
  if (!auctionState.currentPlayerId) return;

  const player = await prisma.player.findUnique({
    where: { id: auctionState.currentPlayerId },
    include: { bids: { orderBy: { amount: "desc" }, take: 1 } },
  });

  if (!player || player.status !== "IN_AUCTION") return;

  const winningBid = player.bids[0];
  if (!winningBid) {
    // No bids, mark as unsold
    await prisma.player.update({
      where: { id: auctionState.currentPlayerId },
      data: { status: "UNSOLD", currentBid: 0 },
    });
  } else {
    // Sell to highest bidder
    const team = await prisma.team.findUnique({
      where: { id: winningBid.teamId },
    });

    if (team) {
      await prisma.player.update({
        where: { id: auctionState.currentPlayerId },
        data: {
          status: "SOLD",
          soldToTeamId: winningBid.teamId,
          soldPrice: winningBid.amount,
        },
      });

      await prisma.team.update({
        where: { id: winningBid.teamId },
        data: {
          remainingBudget: team.remainingBudget - winningBid.amount,
          currentPlayers: team.currentPlayers + 1,
        },
      });
    }
  }

  // Broadcast sale
  try {
    const io = getIO();
    if (io) {
      io.emit("player-sold", {
        playerId: auctionState.currentPlayerId,
      });
    }
  } catch (e) {
    // Socket not initialized
  }

  // Reset auction state
  auctionState.currentPlayerId = null;
  auctionState.isActive = false;
  auctionState.timer = 0;
  if (auctionState.timerInterval) {
    clearInterval(auctionState.timerInterval);
    auctionState.timerInterval = null;
  }
}

export async function GET() {
  try {
    // Calculate elapsed time since last update
    const elapsed = Math.floor((Date.now() - auctionState.lastUpdate) / 1000);
    const currentTimer = Math.max(0, auctionState.timer - elapsed);

    const currentPlayer = auctionState.currentPlayerId
      ? await prisma.player.findUnique({
          where: { id: auctionState.currentPlayerId },
          include: {
            bids: {
              include: { team: true },
              orderBy: { createdAt: "desc" },
              take: 10,
            },
            soldToTeam: true,
          },
        })
      : null;

    return NextResponse.json({
      isActive: auctionState.isActive,
      currentPlayer,
      timer: currentTimer,
    });
  } catch (error) {
    console.error("Error fetching auction status:", error);
    return NextResponse.json(
      { error: "Failed to fetch auction status", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const { action, playerId } = await request.json();

  if (action === "start") {
    auctionState.isActive = true;
    if (playerId) {
      auctionState.currentPlayerId = playerId;
      await prisma.player.update({
        where: { id: playerId },
        data: { status: "IN_AUCTION", currentBid: 0 },
      });
      auctionState.timer = 60; // 1 minute initial timer
      auctionState.lastUpdate = Date.now();
      startTimer();
    }
  } else if (action === "stop") {
    auctionState.isActive = false;
    if (auctionState.timerInterval) {
      clearInterval(auctionState.timerInterval);
      auctionState.timerInterval = null;
    }
  } else if (action === "reset-timer") {
    auctionState.timer = 30; // Reset to 30 seconds on new bid
    auctionState.lastUpdate = Date.now();
    if (auctionState.isActive) {
      startTimer();
    }
  }

  return NextResponse.json({ success: true, state: auctionState });
}

export { auctionState };

