"use client";

import { useState } from "react";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/Badge";
import { ErrandResponse } from "@/lib/api";

interface ErrandHistoryStats {
  totalErrands: number;
  completedErrands: number;
  cancelledErrands: number;
  noShowErrands: number;
  totalMinutes: number;
  byType: Record<string, number>;
}

interface ErrandHistoryProps {
  errands: ErrandResponse[];
  stats: ErrandHistoryStats;
  loading?: boolean;
}

const typeLabels: Record<string, string> = {
  walk: "Walking",
  clean: "Cleaning",
  feed: "Feeding",
  groom: "Grooming",
  socialize: "Socializing",
  transport: "Transport",
  admin: "Admin",
  event: "Event",
  other: "Other",
};

const typeIcons: Record<string, string> = {
  walk: "M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H5m7-1V6",
  clean: "M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z",
  feed: "M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z",
  groom: "M14.121 14.121L19 19m-7-7l7-7m-7 7l-2.879 2.879M12 12L9.121 9.121m0 5.758a3 3 0 10-4.243 4.243 3 3 0 004.243-4.243zm0 0L4.878 9.878a3 3 0 114.243-4.243L9.121 5.636",
  socialize: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z",
  transport: "M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4",
  admin: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",
  event: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z",
  other: "M5 12h14M12 5v14",
};

function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
}

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function ErrandHistory({ errands, stats, loading }: ErrandHistoryProps) {
  const [expanded, setExpanded] = useState(false);

  if (loading) {
    return (
      <Card>
        <CardBody className="animate-pulse">
          <div className="h-24 bg-gray-200 rounded" />
        </CardBody>
      </Card>
    );
  }

  if (stats.totalErrands === 0) {
    return (
      <Card>
        <CardBody className="text-center py-8 text-gray-500">
          No errand history yet.
        </CardBody>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex justify-between items-center">
        <h3 className="font-semibold text-gray-900">Errand History</h3>
        <span className="text-sm text-gray-500">
          {stats.totalErrands} total
        </span>
      </CardHeader>
      <CardBody className="space-y-4">
        {/* Summary Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-green-50 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold text-green-700">
              {stats.completedErrands}
            </div>
            <div className="text-sm text-green-600">Completed</div>
          </div>
          <div className="bg-blue-50 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold text-blue-700">
              {formatDuration(stats.totalMinutes)}
            </div>
            <div className="text-sm text-blue-600">Total Time</div>
          </div>
          {stats.cancelledErrands > 0 && (
            <div className="bg-yellow-50 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-yellow-700">
                {stats.cancelledErrands}
              </div>
              <div className="text-sm text-yellow-600">Cancelled</div>
            </div>
          )}
          {stats.noShowErrands > 0 && (
            <div className="bg-red-50 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-red-700">
                {stats.noShowErrands}
              </div>
              <div className="text-sm text-red-600">No-shows</div>
            </div>
          )}
        </div>

        {/* By Type Breakdown */}
        {Object.keys(stats.byType).length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">
              By Activity Type
            </h4>
            <div className="flex flex-wrap gap-2">
              {Object.entries(stats.byType)
                .sort((a, b) => b[1] - a[1])
                .map(([type, count]) => (
                  <span
                    key={type}
                    className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800"
                  >
                    {typeLabels[type] || type}: {count}
                  </span>
                ))}
            </div>
          </div>
        )}

        {/* Expandable Details */}
        <div>
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-2 text-sm text-primary-600 hover:text-primary-700"
          >
            <svg
              className={`w-4 h-4 transition-transform ${expanded ? "rotate-90" : ""}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
            {expanded ? "Hide details" : "Show details"}
          </button>

          {expanded && (
            <div className="mt-4 space-y-2 max-h-64 overflow-y-auto">
              {errands.map((errand) => (
                <div
                  key={errand.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center">
                      <svg
                        className="w-4 h-4 text-gray-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d={typeIcons[errand.offer?.type || "other"] || typeIcons.other}
                        />
                      </svg>
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">
                        {errand.offer?.name || "Unknown"}
                      </div>
                      <div className="text-sm text-gray-500">
                        {formatDate(errand.scheduledDate)} &middot;{" "}
                        {errand.startTime} - {errand.endTime}
                        {errand.animal && (
                          <> &middot; {errand.animal.name}</>
                        )}
                      </div>
                    </div>
                  </div>
                  <StatusBadge status={errand.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </CardBody>
    </Card>
  );
}

export default ErrandHistory;
