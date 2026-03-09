"use client";

import { IssueCard } from "./issue-card";
import { Inbox } from "lucide-react";
import type { Issue } from "@/lib/types/database";

interface IssueFeedProps {
  issues: Issue[];
  sortBy: "recent" | "upvotes";
  onSortChange: (sort: "recent" | "upvotes") => void;
}

export function IssueFeed({ issues, sortBy, onSortChange }: IssueFeedProps) {
  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-3 border-b">
        <h2 className="font-semibold text-sm">
          {issues.length} Issue{issues.length !== 1 ? "s" : ""}
        </h2>
        <div className="flex bg-muted rounded-lg p-0.5">
          <button
            className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
              sortBy === "recent"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
            onClick={() => onSortChange("recent")}
          >
            Recent
          </button>
          <button
            className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
              sortBy === "upvotes"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
            onClick={() => onSortChange("upvotes")}
          >
            Top
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {issues.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
            <Inbox className="h-10 w-10 mb-3 opacity-40" />
            <p className="text-sm font-medium">No issues in this area</p>
            <p className="text-xs mt-1">Try zooming out or changing filters</p>
          </div>
        ) : (
          issues.map((issue) => <IssueCard key={issue.id} issue={issue} />)
        )}
      </div>
    </div>
  );
}
