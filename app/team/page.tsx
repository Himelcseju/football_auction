"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import Link from "next/link";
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
}

export default function TeamPage() {
  const router = useRouter();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [teamId, setTeamId] = useState<number | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [currentPlayer, setCurrentPlayer] = useState<Player | null>(null);
  const [bidAmount, setBidAmount] = useState("");
  const [team, setTeam] = useState<any>(null);
  const [timer, setTimer] = useState(0);

  useEffect(() => {
    // Get team ID from URL or default to first team
    const fetchInitialData = async () => {
      const teamsRes = await fetch("/api/teams");
      const teamsData = await teamsRes.json();
      if (teamsData.teams && teamsData.teams.length > 0) {
        setTeamId(teamsData.teams[0].id);
      } else {
        router.push("/");
        return;
      }
    };
    fetchInitialData();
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
      fetchAuctionStatus();
      fetchTeamData();
    });

    setSocket(newSocket);
    fetchData();

    return () => {
      newSocket.close();
    };
  }, [teamId]);

  useEffect(() => {
    const interval = setInterval(() => {
      fetchAuctionStatus();
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    await Promise.all([fetchAuctionStatus(), fetchTeamData()]);
  };

  const fetchAuctionStatus = async () => {
    const res = await fetch("/api/auction/status");
    const data = await res.json();
    setCurrentPlayer(data.currentPlayer);
    setTimer(data.timer || 0);
  };

  const fetchTeamData = async () => {
    const res = await fetch("/api/teams");
    const data = await res.json();
    const myTeam = data.teams.find((t: any) => t.id === teamId);
    setTeam(myTeam);
  };

  const placeBid = async () => {
    if (!currentPlayer || !bidAmount || !teamId) return;

    const amount = parseFloat(bidAmount);
    if (isNaN(amount) || amount <= currentPlayer.currentBid) {
      alert("Bid must be higher than current bid");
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
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">Team Dashboard</h1>
          <Link href="/">
            <Button variant="outline">Home</Button>
          </Link>
        </div>

        {team && (
          <div className="grid md:grid-cols-3 gap-6 mb-6">
            <Card>
              <CardHeader>
                <CardTitle>Budget</CardTitle>
                <CardDescription>
                  {formatCurrency(team.remainingBudget)} /{" "}
                  {formatCurrency(team.budget)}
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
            <Card>
              <CardHeader>
                <CardTitle>Team</CardTitle>
                <CardDescription>{team.name}</CardDescription>
              </CardHeader>
            </Card>
          </div>
        )}

        {currentPlayer && currentPlayer.status === "IN_AUCTION" && (
          <Card className="mb-6 border-yellow-500">
            <CardHeader>
              <CardTitle className="text-yellow-600">Current Auction</CardTitle>
              <CardDescription>
                Timer: {timer}s remaining
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h3 className="text-2xl font-bold">{currentPlayer.name}</h3>
                  <p className="text-gray-600">
                    {currentPlayer.role} • {currentPlayer.country} • Age:{" "}
                    {currentPlayer.age}
                  </p>
                  <p className="text-xl font-semibold mt-2">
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
                  />
                  <Button onClick={placeBid} disabled={!bidAmount}>
                    Place Bid
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {team && (
          <Card>
            <CardHeader>
              <CardTitle>Squad</CardTitle>
              <CardDescription>Your team players</CardDescription>
            </CardHeader>
            <CardContent>
              {team.players && team.players.length > 0 ? (
                <div className="space-y-2">
                  {team.players.map((player: Player) => (
                    <div
                      key={player.id}
                      className="flex items-center justify-between p-3 border rounded-lg"
                    >
                      <div>
                        <h4 className="font-semibold">{player.name}</h4>
                        <p className="text-sm text-gray-600">
                          {player.role} • {formatCurrency(player.soldPrice || player.basePrice)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">No players in squad yet</p>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

