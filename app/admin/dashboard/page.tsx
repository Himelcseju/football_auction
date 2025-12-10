"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { formatCurrency } from "@/lib/utils";
import { io } from "socket.io-client";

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

interface Team {
  id: number;
  name: string;
  ownerName: string;
  budget: number;
  remainingBudget: number;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [players, setPlayers] = useState<Player[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [showAddPlayer, setShowAddPlayer] = useState(false);
  const [showAddTeam, setShowAddTeam] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState<Player | null>(null);
  const [auctionStatus, setAuctionStatus] = useState<any>(null);
  const [socket, setSocket] = useState<any>(null);
  const [liveBids, setLiveBids] = useState<any[]>([]);

  // Form states
  const [playerForm, setPlayerForm] = useState({
    name: "",
    age: "",
    country: "",
    role: "",
    basePrice: "",
  });
  const [teamForm, setTeamForm] = useState({
    name: "",
    ownerName: "",
    budget: "100",
  });

  useEffect(() => {
    // Check admin auth
    if (typeof window !== "undefined" && !localStorage.getItem("admin")) {
      router.push("/admin/login");
      return;
    }

    // Initialize Socket.IO for live updates
    const newSocket = io({
      path: "/api/socket",
      transports: ["websocket", "polling"],
    });

    newSocket.on("connect", () => {
      console.log("Admin connected to socket");
    });

    newSocket.on("new-bid", (data) => {
      if (data.bid) {
        setLiveBids((prev) => [data.bid, ...prev].slice(0, 20)); // Keep last 20 bids
      }
      fetchData();
    });

    newSocket.on("player-sold", () => {
      setLiveBids([]);
      fetchData();
    });

    setSocket(newSocket);
    fetchData();
    
    const interval = setInterval(fetchData, 2000);
    return () => {
      clearInterval(interval);
      newSocket.close();
    };
  }, [router]);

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

  const handleAddPlayer = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/players", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: playerForm.name,
          age: parseInt(playerForm.age),
          country: playerForm.country,
          role: playerForm.role,
          basePrice: parseFloat(playerForm.basePrice),
        }),
      });
      if (res.ok) {
        setShowAddPlayer(false);
        setPlayerForm({ name: "", age: "", country: "", role: "", basePrice: "" });
        fetchData();
      }
    } catch (error) {
      console.error("Error adding player:", error);
    }
  };

  const handleAddTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/teams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: teamForm.name,
          ownerName: teamForm.ownerName,
          budget: parseFloat(teamForm.budget),
        }),
      });
      if (res.ok) {
        setShowAddTeam(false);
        setTeamForm({ name: "", ownerName: "", budget: "100" });
        fetchData();
      }
    } catch (error) {
      console.error("Error adding team:", error);
    }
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
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6 pt-24">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <div className="flex gap-2">
            <Link href="/">
              <Button variant="outline">Home</Button>
            </Link>
            <Button
              variant="outline"
              onClick={() => {
                localStorage.removeItem("admin");
                router.push("/admin/login");
              }}
            >
              Logout
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Total Players</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{players.length}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Sold Players</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-green-600">
                {players.filter((p) => p.status === "SOLD").length}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Teams</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{teams.length}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Auction Status</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg font-bold">
                {auctionStatus?.isActive ? "🟢 Active" : "⚪ Inactive"}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Add Buttons */}
        <div className="flex gap-4 mb-6">
          <Button onClick={() => setShowAddPlayer(true)}>+ Add Player</Button>
          <Button onClick={() => setShowAddTeam(true)} variant="outline">
            + Add Team
          </Button>
        </div>

        {/* Add Player Form */}
        {showAddPlayer && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Add New Player</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddPlayer} className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <Input
                    placeholder="Player Name"
                    value={playerForm.name}
                    onChange={(e) =>
                      setPlayerForm({ ...playerForm, name: e.target.value })
                    }
                    required
                  />
                  <Input
                    type="number"
                    placeholder="Age"
                    value={playerForm.age}
                    onChange={(e) =>
                      setPlayerForm({ ...playerForm, age: e.target.value })
                    }
                    required
                  />
                  <Input
                    placeholder="Country"
                    value={playerForm.country}
                    onChange={(e) =>
                      setPlayerForm({ ...playerForm, country: e.target.value })
                    }
                    required
                  />
                  <Input
                    placeholder="Role (Forward, Midfielder, etc.)"
                    value={playerForm.role}
                    onChange={(e) =>
                      setPlayerForm({ ...playerForm, role: e.target.value })
                    }
                    required
                  />
                  <Input
                    type="number"
                    step="0.1"
                    placeholder="Base Price"
                    value={playerForm.basePrice}
                    onChange={(e) =>
                      setPlayerForm({ ...playerForm, basePrice: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="flex gap-2">
                  <Button type="submit">Save Player</Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowAddPlayer(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Add Team Form */}
        {showAddTeam && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Add New Team</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddTeam} className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <Input
                    placeholder="Team Name"
                    value={teamForm.name}
                    onChange={(e) =>
                      setTeamForm({ ...teamForm, name: e.target.value })
                    }
                    required
                  />
                  <Input
                    placeholder="Owner Name"
                    value={teamForm.ownerName}
                    onChange={(e) =>
                      setTeamForm({ ...teamForm, ownerName: e.target.value })
                    }
                    required
                  />
                  <Input
                    type="number"
                    step="0.1"
                    placeholder="Budget"
                    value={teamForm.budget}
                    onChange={(e) =>
                      setTeamForm({ ...teamForm, budget: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="flex gap-2">
                  <Button type="submit">Save Team</Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowAddTeam(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Auction Status */}
        {auctionStatus?.isActive && (
          <Card className="mb-6 border-yellow-500 border-2">
            <CardHeader>
              <CardTitle className="text-yellow-600 text-2xl">🔴 Auction Active</CardTitle>
              <CardDescription className="text-lg">
                Timer: <span className="font-bold text-red-600">{auctionStatus.timer}s</span> | Player:{" "}
                <span className="font-bold">{auctionStatus.currentPlayer?.name}</span>
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex gap-2">
                  <Button onClick={stopAuction} variant="destructive">
                    Stop Auction
                  </Button>
                  <Button 
                    onClick={() => sellPlayer(auctionStatus.currentPlayer?.id)} 
                    variant="outline"
                  >
                    Sell Now
                  </Button>
                </div>
                
                {/* Live Bidding Feed */}
                <div className="mt-4">
                  <h3 className="font-semibold mb-2 text-lg">🔴 Live Bidding Activity</h3>
                  {liveBids.length > 0 ? (
                    <div className="space-y-2 max-h-64 overflow-y-auto border rounded-lg p-3 bg-gray-50 dark:bg-gray-800">
                      {liveBids.map((bid: any) => (
                        <div
                          key={bid.id}
                          className="flex justify-between items-center p-2 bg-white dark:bg-gray-700 rounded border-l-4 border-green-500 animate-pulse"
                        >
                          <div className="flex-1">
                            <span className="font-semibold text-green-600">
                              {bid.team?.name || "Unknown Team"}
                            </span>
                            <span className="text-gray-500 ml-2 text-sm">
                              {new Date(bid.createdAt).toLocaleTimeString()}
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="text-xl font-bold text-green-600">
                              {formatCurrency(bid.amount)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-gray-500 text-center py-4 border rounded-lg bg-gray-50 dark:bg-gray-800">
                      No bids yet. Waiting for teams to place bids...
                    </div>
                  )}
                </div>

                {/* Current Player Info */}
                {auctionStatus.currentPlayer && (
                  <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900 rounded-lg">
                    <h4 className="font-semibold mb-2">Current Player:</h4>
                    <p className="text-lg font-bold">{auctionStatus.currentPlayer.name}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      {auctionStatus.currentPlayer.role} • {auctionStatus.currentPlayer.country}
                    </p>
                    <p className="mt-2">
                      <span className="text-gray-600 dark:text-gray-300">Base Price: </span>
                      <span className="font-semibold">{formatCurrency(auctionStatus.currentPlayer.basePrice)}</span>
                    </p>
                    <p>
                      <span className="text-gray-600 dark:text-gray-300">Current Bid: </span>
                      <span className="font-bold text-green-600 text-xl">
                        {formatCurrency(auctionStatus.currentPlayer.currentBid)}
                      </span>
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Players List */}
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
                      <Button
                        onClick={() => sellPlayer(player.id)}
                        variant="destructive"
                      >
                        Sell Now
                      </Button>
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

