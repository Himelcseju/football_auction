"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import { io, Socket } from "socket.io-client";

interface Player {
  id: number;
  name: string;
  age: number;
  country: string;
  role: string;
  basePrice: number;
  currentBid: number;
  status: string;
  bids?: Array<{
    id: number;
    amount: number;
    team: { name: string };
    createdAt: string;
  }>;
}

export default function TeamBidPage() {
  const router = useRouter();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [teamId, setTeamId] = useState<number | null>(null);
  const [teamName, setTeamName] = useState("");
  const [currentPlayer, setCurrentPlayer] = useState<Player | null>(null);
  const [bidAmount, setBidAmount] = useState("");
  const [team, setTeam] = useState<any>(null);
  const [timer, setTimer] = useState(0);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    // Check team login
    if (typeof window !== "undefined") {
      const storedTeamId = localStorage.getItem("teamId");
      const storedTeamName = localStorage.getItem("teamName");
      if (!storedTeamId) {
        router.push("/team/login");
        return;
      }
      setTeamId(parseInt(storedTeamId));
      setTeamName(storedTeamName || "");
    }
  }, [router]);

  useEffect(() => {
    if (!teamId) return;

    // Initialize Socket.IO client
    const newSocket = io({
      path: "/api/socket",
      transports: ["websocket", "polling"],
    });

    newSocket.on("connect", () => {
      console.log("Connected to server");
    });

    newSocket.on("new-bid", (data) => {
      if (data.player) {
        setCurrentPlayer(data.player);
      }
      fetchAuctionStatus();
    });

    newSocket.on("player-sold", () => {
      setCurrentPlayer(null);
      setIsActive(false);
      fetchAuctionStatus();
      fetchTeamData();
    });

    newSocket.on("timer-update", (data) => {
      setTimer(data.timer);
    });

    setSocket(newSocket);
    fetchData();

    const interval = setInterval(() => {
      fetchAuctionStatus();
    }, 1000);

    return () => {
      clearInterval(interval);
      newSocket.close();
    };
  }, [teamId]);

  const fetchData = async () => {
    await Promise.all([fetchAuctionStatus(), fetchTeamData()]);
  };

  const fetchAuctionStatus = async () => {
    try {
      const res = await fetch("/api/auction/status");
      const data = await res.json();
      setIsActive(data.isActive);
      setTimer(data.timer || 0);
      if (data.currentPlayer) {
        setCurrentPlayer(data.currentPlayer);
      } else {
        setCurrentPlayer(null);
      }
    } catch (error) {
      console.error("Error fetching auction status:", error);
    }
  };

  const fetchTeamData = async () => {
    if (!teamId) return;
    try {
      const res = await fetch("/api/teams");
      const data = await res.json();
      const myTeam = data.teams.find((t: any) => t.id === teamId);
      setTeam(myTeam);
    } catch (error) {
      console.error("Error fetching team:", error);
    }
  };

  const placeBid = async () => {
    if (!currentPlayer || !bidAmount || !teamId) return;

    const amount = parseFloat(bidAmount);
    if (isNaN(amount) || amount <= currentPlayer.currentBid) {
      alert(`Bid must be higher than ${formatCurrency(currentPlayer.currentBid)}`);
      return;
    }

    try {
      const res = await fetch("/api/bids", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teamId,
          playerId: currentPlayer.id,
          amount,
        }),
      });

      if (res.ok) {
        setBidAmount("");
        fetchAuctionStatus();
        fetchTeamData();
      } else {
        const error = await res.json();
        alert(error.error || "Failed to place bid");
      }
    } catch (error) {
      alert("Failed to place bid");
    }
  };

  if (!teamId) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-32 pb-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold">Team: {teamName}</h1>
            <p className="text-gray-600 dark:text-gray-400">Place your bids here</p>
          </div>
          <div className="flex gap-2">
            <Link href="/">
              <Button variant="outline">Home</Button>
            </Link>
            <Button
              variant="outline"
              onClick={() => {
                localStorage.removeItem("teamId");
                localStorage.removeItem("teamName");
                router.push("/team/login");
              }}
            >
              Logout
            </Button>
          </div>
        </div>

        {team && (
          <div className="grid md:grid-cols-2 gap-4 mb-6">
            <Card>
              <CardHeader>
                <CardTitle>Budget</CardTitle>
                <CardDescription>
                  {formatCurrency(team.remainingBudget)} / {formatCurrency(team.budget)}
                </CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Squad Size</CardTitle>
                <CardDescription>
                  {team.currentPlayers} / {team.maxPlayers} players
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        )}

        {isActive && currentPlayer && currentPlayer.status === "IN_AUCTION" ? (
          <Card className="border-yellow-500 border-2">
            <CardHeader>
              <CardTitle className="text-yellow-600 text-2xl">Current Auction</CardTitle>
              <CardDescription className="text-lg">
                Timer: <span className="font-bold text-red-600">{timer}s</span> remaining
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div>
                  <h3 className="text-3xl font-bold mb-2">{currentPlayer.name}</h3>
                  <p className="text-gray-600 dark:text-gray-400 text-lg">
                    {currentPlayer.role} • {currentPlayer.country} • Age: {currentPlayer.age}
                  </p>
                  <p className="text-2xl font-semibold mt-4 text-green-600">
                    Current Bid: {formatCurrency(currentPlayer.currentBid)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    placeholder="Enter bid amount"
                    value={bidAmount}
                    onChange={(e) => setBidAmount(e.target.value)}
                    min={currentPlayer.currentBid + 0.1}
                    step="0.1"
                    className="text-lg"
                  />
                  <Button onClick={placeBid} disabled={!bidAmount} size="lg">
                    Place Bid
                  </Button>
                </div>
                {currentPlayer.bids && currentPlayer.bids.length > 0 && (
                  <div>
                    <h4 className="font-semibold mb-2">Recent Bids:</h4>
                    <div className="space-y-1">
                      {currentPlayer.bids.slice(0, 5).map((bid) => (
                        <div
                          key={bid.id}
                          className="flex justify-between p-2 bg-gray-100 dark:bg-gray-800 rounded"
                        >
                          <span>{bid.team.name}</span>
                          <span className="font-semibold">{formatCurrency(bid.amount)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="py-16 text-center">
              <h2 className="text-2xl font-bold text-gray-600 mb-4">
                No Active Auction
              </h2>
              <p className="text-gray-500">
                Waiting for admin to start next auction...
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

