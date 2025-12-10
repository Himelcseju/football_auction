"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import Link from "next/link";

interface Player {
  id: number;
  name: string;
  age: number;
  country: string;
  role: string;
  basePrice: number;
  currentBid: number;
  status: string;
  soldPrice?: number;
  soldToTeam?: { name: string };
}

export default function AdminPage() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [teams, setTeams] = useState<any[]>([]);
  const [auctionStatus, setAuctionStatus] = useState<any>(null);
  const [selectedPlayer, setSelectedPlayer] = useState<number | null>(null);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 2000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    const [playersRes, teamsRes, statusRes] = await Promise.all([
      fetch("/api/players"),
      fetch("/api/teams"),
      fetch("/api/auction/status"),
    ]);
    const playersData = await playersRes.json();
    const teamsData = await teamsRes.json();
    const statusData = await statusRes.json();
    setPlayers(playersData.players || []);
    setTeams(teamsData.teams || []);
    setAuctionStatus(statusData);
  };

  const startAuction = async (playerId: number) => {
    await fetch("/api/auction/status", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "start", playerId }),
    });
    fetchData();
  };

  const stopAuction = async () => {
    await fetch("/api/auction/status", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "stop" }),
    });
    fetchData();
  };

  const sellPlayer = async (playerId: number) => {
    await fetch("/api/auction/sell", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ playerId }),
    });
    fetchData();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "SOLD":
        return "bg-green-500";
      case "IN_AUCTION":
        return "bg-yellow-500";
      case "UNSOLD":
        return "bg-gray-500";
      default:
        return "bg-gray-500";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">Admin Panel</h1>
          <Link href="/">
            <Button variant="outline">Home</Button>
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-6">
          <Card>
            <CardHeader>
              <CardTitle>Total Players</CardTitle>
              <CardDescription>{players.length} players</CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Sold Players</CardTitle>
              <CardDescription>
                {players.filter((p) => p.status === "SOLD").length} sold
              </CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Teams</CardTitle>
              <CardDescription>{teams.length} teams</CardDescription>
            </CardHeader>
          </Card>
        </div>

        {auctionStatus?.isActive && (
          <Card className="mb-6 border-yellow-500">
            <CardHeader>
              <CardTitle className="text-yellow-600">Auction Active</CardTitle>
              <CardDescription>
                Timer: {auctionStatus.timer}s | Player:{" "}
                {auctionStatus.currentPlayer?.name}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={stopAuction} variant="destructive">
                Stop Auction
              </Button>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Players</CardTitle>
            <CardDescription>Manage players and start auctions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {players.map((player) => (
                <div
                  key={player.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{player.name}</h3>
                      <Badge className={getStatusColor(player.status)}>
                        {player.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600">
                      {player.role} • {player.country} • Age: {player.age}
                    </p>
                    <p className="text-sm font-medium">
                      Base: {formatCurrency(player.basePrice)} | Current:{" "}
                      {formatCurrency(player.currentBid)}
                      {player.soldPrice && (
                        <> | Sold: {formatCurrency(player.soldPrice)}</>
                      )}
                    </p>
                    {player.soldToTeam && (
                      <p className="text-sm text-green-600">
                        Sold to: {player.soldToTeam.name}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    {player.status === "UNSOLD" && (
                      <Button
                        onClick={() => startAuction(player.id)}
                        disabled={auctionStatus?.isActive}
                      >
                        Start Auction
                      </Button>
                    )}
                    {player.status === "IN_AUCTION" && (
                      <>
                        <Button
                          onClick={() => sellPlayer(player.id)}
                          variant="destructive"
                        >
                          Sell Now
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

