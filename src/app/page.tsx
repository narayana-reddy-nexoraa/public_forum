"use client";

import { useState, useCallback } from "react";
import { MapContainer } from "@/components/map/map-container";
import { MapControls } from "@/components/map/map-controls";
import { IssueFeed } from "@/components/feed/issue-feed";
import { BottomSheet } from "@/components/feed/bottom-sheet";
import { useIssues } from "@/lib/hooks/use-issues";
import { Plus, PanelRightOpen, PanelRightClose } from "lucide-react";
import Link from "next/link";
import type { IssueCategory } from "@/lib/types/database";

export default function HomePage() {
  const [showHeatMap, setShowHeatMap] = useState(false);
  const [category, setCategory] = useState<IssueCategory | "all">("all");
  const [timeFilter, setTimeFilter] = useState<"7d" | "30d" | "all">("all");
  const [sortBy, setSortBy] = useState<"recent" | "upvotes">("recent");
  const [bounds, setBounds] = useState<{ north: number; south: number; east: number; west: number } | undefined>();
  const [panelOpen, setPanelOpen] = useState(true);

  const { issues, loading } = useIssues({ category, timeFilter, sortBy, bounds });

  const handleBoundsChange = useCallback((b: typeof bounds) => setBounds(b), []);

  return (
    <div className="flex-1 flex relative overflow-hidden">
      {/* Map */}
      <div className="flex-1 relative">
        <MapContainer
          issues={issues}
          showHeatMap={showHeatMap}
          onBoundsChange={handleBoundsChange}
        />
        <MapControls
          showHeatMap={showHeatMap}
          onToggleHeatMap={() => setShowHeatMap(!showHeatMap)}
          selectedCategory={category}
          onCategoryChange={setCategory}
          timeFilter={timeFilter}
          onTimeFilterChange={setTimeFilter}
        />

        {/* Panel toggle button (desktop) */}
        <button
          onClick={() => setPanelOpen(!panelOpen)}
          className="hidden md:flex absolute top-3 right-3 z-[1000] h-9 w-9 rounded-xl bg-white/80 backdrop-blur-xl shadow-lg border border-white/20 items-center justify-center hover:bg-white/95 transition-all active:scale-95"
        >
          {panelOpen ? <PanelRightClose className="h-4 w-4" /> : <PanelRightOpen className="h-4 w-4" />}
        </button>
      </div>

      {/* Desktop side panel */}
      <div
        className={`hidden md:flex border-l flex-col bg-background transition-all duration-300 ease-out ${
          panelOpen ? "w-[380px]" : "w-0 border-l-0 overflow-hidden"
        }`}
      >
        <IssueFeed issues={issues} sortBy={sortBy} onSortChange={setSortBy} />
      </div>

      {/* Mobile bottom sheet */}
      <BottomSheet>
        <IssueFeed issues={issues} sortBy={sortBy} onSortChange={setSortBy} />
      </BottomSheet>

      {/* Floating report button (mobile) */}
      <Link
        href="/report"
        className="fixed bottom-[220px] right-4 z-[1001] md:hidden bg-primary text-primary-foreground rounded-2xl p-4 shadow-lg hover:shadow-xl hover:bg-primary/90 transition-all active:scale-95"
      >
        <Plus className="h-6 w-6" />
      </Link>
    </div>
  );
}
