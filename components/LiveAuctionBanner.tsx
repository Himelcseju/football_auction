"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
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
}

export default function LiveAuctionBanner() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [currentPlayer, setCurrentPlayer] = useState<Player | null>(null);
  const [timer, setTimer] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const newSocket = io({
      path: "/api/socket",
      transports: ["websocket", "polling"],
    });

    newSocket.on("connect", () => {
      console.log("Connected to live banner");
    });

    newSocket.on("new-bid", (data) => {
      if (data.player) {
        setCurrentPlayer(data.player);
        setIsVisible(true);
      }
    });

    newSocket.on("player-sold", () => {
      setCurrentPlayer(null);
      setIsActive(false);
      setIsVisible(false);
      setTimeout(() => {
        fetchAuctionStatus();
      }, 2000);
    });

    newSocket.on("timer-update", (data) => {
      setTimer(data.timer);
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
      if (data.currentPlayer && data.isActive) {
        setCurrentPlayer(data.currentPlayer);
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    } catch (error) {
      console.error("Error fetching auction status:", error);
    }
  };

  const getTimerColor = () => {
    if (timer > 15) return "text-green-600";
    if (timer > 5) return "text-yellow-600";
    return "text-red-600 animate-pulse";
  };

  if (!isVisible || !currentPlayer) {
    return null;
  }

  return (
    <div className="fixed top-0 left-0 right-0 z-50 shadow-2xl animate-slideDown">
      <Card className="rounded-none border-b-4 border-yellow-500 bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900 dark:to-orange-900">
        <CardContent className="p-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex-1 min-w-[300px]">
              <div className="flex items-center gap-3 mb-2">
                <Badge className="bg-yellow-500 text-white text-lg px-3 py-1 animate-pulse">
                  🔴 LIVE AUCTION
                </Badge>
                <span className={`text-3xl font-bold ${getTimerColor()}`}>
                  {timer}s
                </span>
              </div>
              <h3 className="text-2xl font-bold">{currentPlayer.name}</h3>
              <p className="text-gray-600 dark:text-gray-300">
                {currentPlayer.role} • {currentPlayer.country} • Age: {currentPlayer.age}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600 dark:text-gray-400">Current Bid</p>
              <p className="text-3xl font-bold text-green-600">
                {formatCurrency(currentPlayer.currentBid)}
              </p>
            </div>
            <div>
              <Link href="/team/bid">
                <Button size="lg" className="bg-green-600 hover:bg-green-700">
                  Place Bid →
                </Button>
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

