"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface Team {
  id: number;
  name: string;
  ownerName: string;
  logo?: string;
  budget: number;
  remainingBudget: number;
  maxPlayers: number;
  currentPlayers: number;
  _count?: {
    players: number;
  };
}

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
  soldToTeam?: {
    name: string;
  };
}

export default function Home() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [teamsRes, playersRes] = await Promise.all([
        fetch("/api/teams"),
        fetch("/api/players"),
      ]);
      const teamsData = await teamsRes.json();
      const playersData = await playersRes.json();
      setTeams(teamsData.teams || []);
      setPlayers(playersData.players || []);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8 pt-20">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
              ⚽ Football Player Auction
            </h1>
            <p className="text-gray-600 dark:text-gray-300">
              Live auction system for football players
            </p>
          </div>
          <div className="flex gap-2">
            <Link href="/team/login">
              <Button variant="outline">Team Login</Button>
            </Link>
            <Link href="/admin/login">
              <Button variant="outline">Admin Login</Button>
            </Link>
          </div>
        </div>

        {/* Teams Section */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">
            Teams
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {teams.map((team) => (
              <Link key={team.id} href={`/team/${team.id}`}>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                  <CardHeader>
                    <CardTitle className="text-xl">{team.name}</CardTitle>
                    <CardDescription>{team.ownerName}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">Budget:</span>
                        <span className="font-semibold">
                          {formatCurrency(team.remainingBudget)} / {formatCurrency(team.budget)}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">Players:</span>
                        <span className="font-semibold">
                          {team.currentPlayers} / {team.maxPlayers}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>

        {/* Players Section */}
        <div>
          <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">
            Players
          </h2>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2">Name</th>
                    <th className="text-left p-2">Role</th>
                    <th className="text-left p-2">Country</th>
                    <th className="text-left p-2">Age</th>
                    <th className="text-left p-2">Base Price</th>
                    <th className="text-left p-2">Current Bid</th>
                    <th className="text-left p-2">Status</th>
                    <th className="text-left p-2">Sold To</th>
                  </tr>
                </thead>
                <tbody>
                  {players.map((player) => (
                    <tr key={player.id} className="border-b hover:bg-gray-50 dark:hover:bg-gray-700">
                      <td className="p-2 font-semibold">{player.name}</td>
                      <td className="p-2">{player.role}</td>
                      <td className="p-2">{player.country}</td>
                      <td className="p-2">{player.age}</td>
                      <td className="p-2">{formatCurrency(player.basePrice)}</td>
                      <td className="p-2 font-semibold text-green-600">
                        {formatCurrency(player.currentBid)}
                      </td>
                      <td className="p-2">
                        <Badge className={getStatusColor(player.status)}>
                          {player.status}
                        </Badge>
                      </td>
                      <td className="p-2">
                        {player.soldToTeam ? (
                          <span className="text-green-600">{player.soldToTeam.name}</span>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Live Screen Link */}
        <div className="mt-8 text-center">
          <Link href="/live">
            <Button size="lg" className="text-lg px-8">
              📺 View Live Auction Screen
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
