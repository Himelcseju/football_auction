"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";

interface Team {
  id: number;
  name: string;
  ownerName: string;
  logo?: string;
  budget: number;
  remainingBudget: number;
  maxPlayers: number;
  currentPlayers: number;
  players: Player[];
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
}

export default function TeamProfile() {
  const params = useParams();
  const teamId = parseInt(params.id as string);
  const [team, setTeam] = useState<Team | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (teamId) {
      fetchTeamData();
    }
  }, [teamId]);

  const fetchTeamData = async () => {
    try {
      const res = await fetch(`/api/teams?id=${teamId}`);
      const data = await res.json();
      if (data.team) {
        setTeam(data.team);
      }
    } catch (error) {
      console.error("Error fetching team:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  if (!team) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Team not found</h1>
          <Link href="/">
            <Button>Go Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6 pt-24">
      <div className="max-w-6xl mx-auto">
        <Link href="/" className="mb-4 inline-block">
          <Button variant="outline">← Back to Home</Button>
        </Link>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-3xl">{team.name}</CardTitle>
            <CardDescription className="text-lg">Owner: {team.ownerName}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-6">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Budget</p>
                <p className="text-2xl font-bold">{formatCurrency(team.budget)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Remaining Budget</p>
                <p className="text-2xl font-bold text-green-600">
                  {formatCurrency(team.remainingBudget)}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Squad Size</p>
                <p className="text-2xl font-bold">
                  {team.currentPlayers} / {team.maxPlayers}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Squad</CardTitle>
            <CardDescription>Players in {team.name}</CardDescription>
          </CardHeader>
          <CardContent>
            {team.players && team.players.length > 0 ? (
              <div className="space-y-4">
                {team.players.map((player) => (
                  <div
                    key={player.id}
                    className="flex items-center justify-between p-4 border rounded-lg"
                  >
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg">{player.name}</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {player.role} • {player.country} • Age: {player.age}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-green-600">
                        {formatCurrency(player.soldPrice || player.basePrice)}
                      </p>
                      <Badge className="bg-green-500">SOLD</Badge>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">No players in squad yet</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

