"use client";

import { use, useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { PageHeader, Breadcrumb } from "@/components/layout/PageHeader";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { PageLoading, LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { PageError } from "@/components/ui/ErrorMessage";
import { Button } from "@/components/ui/Button";
import { api, ApiError, VolunteerRequestResponse } from "@/lib/api";
import { getActivityTypeConfig, getSpeciesConfig } from "@/lib/constants";

interface ShelterRequestsPageProps {
  params: Promise<{ id: string }>;
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatRelativeDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  return formatDate(dateString);
}

function RequestStatusBadge({ status }: { status: string }) {
  const statusStyles = {
    pending: "bg-yellow-100 text-yellow-800",
    approved: "bg-green-100 text-green-800",
    rejected: "bg-red-100 text-red-800",
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${
        statusStyles[status as keyof typeof statusStyles] || "bg-gray-100 text-gray-800"
      }`}
    >
      {status}
    </span>
  );
}

export default function ShelterRequestsPage({ params }: ShelterRequestsPageProps) {
  const { id: shelterId } = use(params);
  const [requests, setRequests] = useState<VolunteerRequestResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("pending");
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [shelterName, setShelterName] = useState<string>("");
  const [rejectModalId, setRejectModalId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.volunteerRequests.list({
        shelterId,
        status: statusFilter || undefined,
      });

      if (response.success && response.data) {
        setRequests(response.data);
        if (response.data.length > 0 && response.data[0].shelter) {
          setShelterName(response.data[0].shelter.name);
        }
      } else {
        setError(response.error || "Failed to load requests");
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("An unexpected error occurred");
      }
    } finally {
      setLoading(false);
    }
  }, [shelterId, statusFilter]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  // Fetch shelter name if we don't have it from requests
  useEffect(() => {
    if (!shelterName) {
      api.shelters.get(shelterId).then((response) => {
        if (response.success && response.data) {
          setShelterName(response.data.name);
        }
      });
    }
  }, [shelterId, shelterName]);

  const handleApprove = async (requestId: string) => {
    setActionLoading(requestId);
    try {
      const response = await api.volunteerRequests.approve(requestId);
      if (response.success) {
        fetchRequests();
      } else {
        alert(response.error || "Failed to approve request");
      }
    } catch (err) {
      if (err instanceof ApiError) {
        alert(err.message);
      } else {
        alert("An unexpected error occurred");
      }
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (requestId: string) => {
    setActionLoading(requestId);
    try {
      const response = await api.volunteerRequests.reject(requestId, {
        reason: rejectReason || undefined,
      });
      if (response.success) {
        setRejectModalId(null);
        setRejectReason("");
        fetchRequests();
      } else {
        alert(response.error || "Failed to reject request");
      }
    } catch (err) {
      if (err instanceof ApiError) {
        alert(err.message);
      } else {
        alert("An unexpected error occurred");
      }
    } finally {
      setActionLoading(null);
    }
  };

  const statusOptions = [
    { value: "", label: "All Requests" },
    { value: "pending", label: "Pending" },
    { value: "approved", label: "Approved" },
    { value: "rejected", label: "Rejected" },
  ];

  const pendingCount = requests.filter((r) => r.status === "pending").length;

  return (
    <div>
      <PageHeader
        title="Volunteer Requests"
        breadcrumb={
          <Breadcrumb
            items={[
              { label: "Shelters", href: "/shelters" },
              { label: shelterName || "Shelter", href: `/shelters/${shelterId}` },
              { label: "Requests" },
            ]}
          />
        }
      />

      {/* Filter Bar */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white"
          >
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          {statusFilter === "pending" && pendingCount > 0 && (
            <span className="text-sm text-gray-600">
              {pendingCount} pending {pendingCount === 1 ? "request" : "requests"}
            </span>
          )}
        </div>

        <Button variant="ghost" onClick={fetchRequests} disabled={loading}>
          Refresh
        </Button>
      </div>

      {/* Requests List */}
      {loading ? (
        <Card>
          <CardBody>
            <div className="flex items-center justify-center py-12">
              <LoadingSpinner />
              <span className="ml-3 text-gray-500">Loading requests...</span>
            </div>
          </CardBody>
        </Card>
      ) : error ? (
        <PageError message={error} onRetry={fetchRequests} />
      ) : requests.length === 0 ? (
        <Card>
          <CardBody>
            <div className="text-center py-12">
              <div className="text-4xl mb-4">📭</div>
              <h4 className="text-lg font-semibold text-gray-900 mb-2">No Requests Found</h4>
              <p className="text-gray-500">
                {statusFilter
                  ? `No ${statusFilter} requests at this time.`
                  : "No volunteer requests have been submitted yet."}
              </p>
            </div>
          </CardBody>
        </Card>
      ) : (
        <div className="space-y-4">
          {requests.map((request) => {
            const activityConfig = getActivityTypeConfig(request.activityType);
            const speciesConfig = request.animal ? getSpeciesConfig(request.animal.species) : null;

            return (
              <Card key={request.id} hoverable>
                <CardBody>
                  <div className="flex items-start gap-4">
                    {/* Activity Icon */}
                    <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0 text-2xl">
                      {activityConfig.emoji}
                    </div>

                    {/* Request Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-gray-900">
                          {activityConfig.label}
                        </span>
                        <RequestStatusBadge status={request.status} />
                      </div>

                      <p className="text-sm text-gray-600 mt-1">
                        Requested by{" "}
                        <span className="font-medium">{request.volunteer.name}</span>
                        {request.volunteer.email && (
                          <span className="text-gray-400"> ({request.volunteer.email})</span>
                        )}
                      </p>

                      {request.animal && (
                        <div className="flex items-center gap-2 mt-2">
                          <span className="text-sm text-gray-500">For animal:</span>
                          <Link
                            href={`/animals/${request.animal.id}`}
                            className="inline-flex items-center gap-1 text-sm font-medium text-primary-600 hover:underline"
                          >
                            {speciesConfig?.emoji} {request.animal.name}
                          </Link>
                        </div>
                      )}

                      <div className="flex items-center gap-4 mt-3 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          {formatDate(request.proposedDate)}
                        </div>
                        <div className="flex items-center gap-1">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          {request.proposedTime} ({request.estimatedMinutes} min)
                        </div>
                      </div>

                      {request.message && (
                        <p className="mt-3 text-sm text-gray-600 italic bg-gray-50 p-2 rounded">
                          &quot;{request.message}&quot;
                        </p>
                      )}

                      {request.status === "rejected" && request.rejectionReason && (
                        <p className="mt-3 text-sm text-red-600 bg-red-50 p-2 rounded">
                          Rejection reason: {request.rejectionReason}
                        </p>
                      )}

                      <p className="text-xs text-gray-400 mt-2">
                        Submitted {formatRelativeDate(request.createdAt)}
                      </p>
                    </div>

                    {/* Actions */}
                    {request.status === "pending" && (
                      <div className="flex flex-col gap-2 flex-shrink-0">
                        <Button
                          size="sm"
                          onClick={() => handleApprove(request.id)}
                          loading={actionLoading === request.id}
                          disabled={actionLoading !== null}
                        >
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setRejectModalId(request.id)}
                          disabled={actionLoading !== null}
                        >
                          Reject
                        </Button>
                      </div>
                    )}

                    {request.status === "approved" && request.errand && (
                      <Link href={`/shelters/${shelterId}/errands`}>
                        <Button size="sm" variant="ghost">
                          View Errand
                        </Button>
                      </Link>
                    )}
                  </div>
                </CardBody>
              </Card>
            );
          })}
        </div>
      )}

      {/* Reject Modal */}
      {rejectModalId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50 transition-opacity"
            onClick={() => {
              setRejectModalId(null);
              setRejectReason("");
            }}
            aria-hidden="true"
          />
          <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Reject Request
              </h3>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Reason (optional)
                </label>
                <textarea
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="Provide a reason for rejection..."
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 resize-none"
                />
              </div>
              <div className="flex justify-end gap-3">
                <Button
                  variant="ghost"
                  onClick={() => {
                    setRejectModalId(null);
                    setRejectReason("");
                  }}
                  disabled={actionLoading !== null}
                >
                  Cancel
                </Button>
                <Button
                  variant="danger"
                  onClick={() => handleReject(rejectModalId)}
                  loading={actionLoading === rejectModalId}
                >
                  Reject Request
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
