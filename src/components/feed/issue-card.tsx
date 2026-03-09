"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { ArrowBigUp, MessageCircle, Clock } from "lucide-react";
import { CATEGORY_LABELS, CATEGORY_ICONS, type Issue } from "@/lib/types/database";

function timeAgo(date: string): string {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

interface IssueCardProps {
  issue: Issue;
  commentCount?: number;
}

export function IssueCard({ issue, commentCount = 0 }: IssueCardProps) {
  const thumbnail = issue.media_urls?.[0];

  return (
    <Link href={`/issue/${issue.id}`}>
      <div className="group p-3 rounded-xl border bg-card hover:bg-accent/40 hover:border-accent transition-all duration-200 hover:shadow-sm cursor-pointer">
        <div className="flex gap-3">
          {thumbnail && (
            <img
              src={thumbnail}
              alt=""
              className="w-16 h-16 rounded-lg object-cover flex-shrink-0 group-hover:scale-105 transition-transform duration-200"
              loading="lazy"
            />
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 mb-1">
              <span className="text-sm">{CATEGORY_ICONS[issue.category]}</span>
              <Badge variant="secondary" className="text-[11px] rounded-md font-medium">
                {CATEGORY_LABELS[issue.category]}
              </Badge>
            </div>
            <h3 className="font-medium text-sm truncate group-hover:text-primary transition-colors">
              {issue.title}
            </h3>
            {issue.area && (
              <p className="text-xs text-muted-foreground truncate mt-0.5">{issue.area}</p>
            )}
            <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <ArrowBigUp className="h-3.5 w-3.5" />
                {issue.upvote_count}
              </span>
              <span className="flex items-center gap-1">
                <MessageCircle className="h-3.5 w-3.5" />
                {commentCount}
              </span>
              <span className="flex items-center gap-1 ml-auto">
                <Clock className="h-3.5 w-3.5" />
                {timeAgo(issue.created_at)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
