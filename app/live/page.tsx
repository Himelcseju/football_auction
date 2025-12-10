"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import { io, Socket } from "socket.io-client";
import Link from "next/link";
import { Button } from "@/components/ui/button";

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

export default function LivePage() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [currentPlayer, setCurrentPlayer] = useState<Player | null>(null);
  const [timer, setTimer] = useState(0);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    const newSocket = io({
      path: "/api/socket",
      transports: ["websocket", "polling"],
    });

    newSocket.on("connect", () => {
      console.log("Connected to live screen");
    });

    newSocket.on("new-bid", (data) => {
      if (data.player) {
        setCurrentPlayer(data.player);
      }
    });

    newSocket.on("player-sold", (data) => {
      setCurrentPlayer(null);
      setIsActive(false);
      setTimeout(() => {
        fetchAuctionStatus();
      }, 3000);
    });

    setSocket(newSocket);
    fetchAuctionStatus();

    const interval = setInterval(() => {
      fetchAuctionStatus();
    }, 1000);

    return () => {
      clearInterval(interval);
      newSocket.close();
    };
  }, []);

  const fetchAuctionStatus = async () => {
    try {
      const res = await fetch("/api/auction/status");
      const data = await res.json();
      setIsActive(data.isActive);
      setTimer(data.timer || 0);
      if (data.currentPlayer) {
        setCurrentPlayer(data.currentPlayer);
      }
    } catch (error) {
      console.error("Error fetching auction status:", error);
    }
  };

  const getTimerColor = () => {
    if (timer > 15) return "text-green-600";
    if (timer > 5) return "text-yellow-600";
    return "text-red-600";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 p-6 pt-24">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-4xl font-bold text-white">LIVE AUCTION SCREEN</h1>
          <div className="flex gap-2">
            <Link href="/team/bid">
              <Button className="bg-green-600 hover:bg-green-700">Team Bidding</Button>
            </Link>
            <Link href="/">
              <Button variant="outline" className="bg-white">Home</Button>
            </Link>
          </div>
        </div>

        {isActive && currentPlayer ? (
          <div className="space-y-6">
            <Card className="bg-white/95 backdrop-blur">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-4xl mb-2">
                      {currentPlayer.name}
                    </CardTitle>
                    <CardDescription className="text-lg">
                      {currentPlayer.role} • {currentPlayer.country} • Age:{" "}
                      {currentPlayer.age}
                    </CardDescription>
                  </div>
                  <Badge className="bg-yellow-500 text-white text-lg px-4 py-2">
                    IN AUCTION
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <div className={`text-8xl font-bold mb-4 ${getTimerColor()}`}>
                    {timer}
                  </div>
                  <p className="text-2xl text-gray-600 mb-6">seconds remaining</p>
                  <div className="text-5xl font-bold text-green-600">
                    {formatCurrency(currentPlayer.currentBid)}
                  </div>
                  <p className="text-xl text-gray-500 mt-2">Current Bid</p>
                </div>
              </CardContent>
            </Card>

            {currentPlayer.bids && currentPlayer.bids.length > 0 && (
              <Card className="bg-white/95 backdrop-blur">
                <CardHeader>
                  <CardTitle>Recent Bids</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {currentPlayer.bids.slice(0, 5).map((bid) => (
                      <div
                        key={bid.id}
                        className="flex justify-between items-center p-3 bg-gray-50 rounded-lg"
                      >
                        <span className="font-semibold">{bid.team.name}</span>
                        <span className="text-lg font-bold text-green-600">
                          {formatCurrency(bid.amount)}
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        ) : (
          <Card className="bg-white/95 backdrop-blur">
            <CardContent className="py-16 text-center">
              <h2 className="text-3xl font-bold text-gray-600 mb-4">
                Auction Not Active
              </h2>
              <p className="text-xl text-gray-500">
                Waiting for admin to start next auction...
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

