
import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  BriefcaseBusiness,
  Search,
  MapPin,
  Clock,
  Plus,
  Users,
  X,
  CheckCircle,
  XCircle,
  LoaderCircle,
  RefreshCw,
  Eye,
  Ban,
} from "lucide-react";

import { fetchEmployerJobs } from "../../features/jobs/jobSlice.js";
import axiosInstance from "../../servies/axiosInstance.js"

// Format enum values such as FULL_DAY into Full Day
const formatLabel = (value) => {
  if (!value) return "Not specified";

  return value
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

// Format location object returned by backend
const formatLocation = (location) => {
  if (!location) return "Location not specified";

  return [
    location.area,
    location.city,
    location.state,
    location.pincode,
  ]
    .filter(Boolean)
    .join(", ");
};

// Format salary
const formatSalary = (min, max) => {
  const format = (value) =>
    value == null
      ? "Not specified"
      : `₹${Number(value).toLocaleString("en-IN")}`;

  if (min == null && max == null) return "Not specified";

  return `${format(min)} - ${format(max)}`;
};

const tabs = ["All Jobs", "Open", "Closed"];

function ManageJobs() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    employerJobs,
    employerJobsStatus,
    employerJobsError,
  } = useSelector((state) => state.jobs);

  const [activeTab, setActiveTab] = useState("All Jobs");
  const [search, setSearch] = useState("");
  const [shiftFilter, setShiftFilter] = useState("All");

  const [selectedJob, setSelectedJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [applicationsStatus, setApplicationsStatus] = useState("idle");
  const [applicationsError, setApplicationsError] = useState(null);

  const [actionLoading, setActionLoading] = useState(null);
  const [actionError, setActionError] = useState(null);

  useEffect(() => {
    dispatch(fetchEmployerJobs());
  }, [dispatch]);

  // -----------------------------
  // JOB STATISTICS
  // -----------------------------

  const activeCount = employerJobs.filter(
    (job) => job.status === "OPEN"
  ).length;

  const closedCount = employerJobs.filter(
    (job) => job.status === "CLOSED"
  ).length;

  // -----------------------------
  // SEARCH AND FILTER
  // -----------------------------

  const filteredJobs = useMemo(() => {
    let result = [...employerJobs];

    if (activeTab === "Open") {
      result = result.filter((job) => job.status === "OPEN");
    }

    if (activeTab === "Closed") {
      result = result.filter((job) => job.status === "CLOSED");
    }

    if (search.trim()) {
      const query = search.toLowerCase();

      result = result.filter((job) => {
        const searchableText = [
          job.jobType,
          job.description,
          formatLocation(job.location),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return searchableText.includes(query);
      });
    }

    if (shiftFilter !== "All") {
      result = result.filter(
        (job) => job.shiftType === shiftFilter
      );
    }

    return result.sort((a, b) => b.id - a.id);
  }, [employerJobs, activeTab, search, shiftFilter]);

  // -----------------------------
  // CLOSE JOB
  // -----------------------------

  const handleCloseJob = async (jobId) => {
    const confirmed = window.confirm(
      "Are you sure you want to close this job?"
    );

    if (!confirmed) return;

    setActionLoading(`close-${jobId}`);
    setActionError(null);

    try {
      await axiosInstance.put(`/employer/${jobId}/close`);

      await dispatch(fetchEmployerJobs()).unwrap();
    } catch (error) {
      setActionError(
        error.response?.data?.message ||
        error.message ||
        "Failed to close job"
      );
    } finally {
      setActionLoading(null);
    }
  };

  // -----------------------------
  // FETCH JOB APPLICATIONS
  // -----------------------------

  const handleViewApplications = async (job) => {
    setSelectedJob(job);
    setApplications([]);
    setApplicationsError(null);
    setApplicationsStatus("loading");

    try {
      const response = await axiosInstance.get(
        `/employer/jobs/${job.id}/applications`
      );

      setApplications(response.data);
      setApplicationsStatus("succeeded");
    } catch (error) {
      setApplicationsError(
        error.response?.data?.message ||
        "Failed to load applications"
      );
      setApplicationsStatus("failed");
    }
  };

  // -----------------------------
  // ACCEPT / REJECT APPLICATION
  // -----------------------------

  const handleApplicationAction = async (applicationId, action) => {
    setActionLoading(`${action}-${applicationId}`);
    setActionError(null);

    try {
      await axiosInstance.put(
        `/employer/${applicationId}/${action}`
      );

      // Update the application displayed in the modal
      setApplications((previous) =>
        previous.map((application) =>
          application.id === applicationId
            ? {
                ...application,
                status:
                  action === "accept" ? "ACCEPTED" : "REJECTED",
              }
            : application
        )
      );
    } catch (error) {
      setActionError(
        error.response?.data?.message ||
        `Failed to ${action} application`
      );
    } finally {
      setActionLoading(null);
    }
  };

  // -----------------------------
  // LOADING STATE
  // -----------------------------

  if (
    employerJobsStatus === "loading" &&
    employerJobs.length === 0
  ) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex items-center gap-3 text-muted">
          <LoaderCircle className="animate-spin" size={22} />
          <span>Loading your job postings...</span>
        </div>
      </div>
    );
  }

  // -----------------------------
  // ERROR STATE
  // -----------------------------

  if (
    employerJobsStatus === "failed" &&
    employerJobs.length === 0
  ) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <XCircle size={40} className="mx-auto mb-4 text-danger" />

        <h2 className="text-lg font-semibold">
          Unable to load your jobs
        </h2>

        <p className="mt-2 text-sm text-muted">
          {employerJobsError}
        </p>

        <button
          onClick={() => dispatch(fetchEmployerJobs())}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <main className="mx-auto w-full max-w-[1500px] px-4 py-8 sm:px-6 lg:px-8">

        {/* PAGE HEADER */}

        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Manage Jobs
            </h1>

            <p className="mt-2 text-sm text-muted">
              Manage your job postings and review applications.
            </p>
          </div>

          <button
            onClick={() => navigate("/employer/jobs/create")}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary-hover"
          >
            <Plus size={18} />
            Post New Job
          </button>
        </div>

        {/* STATISTICS */}

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">

          <StatCard
            title="Total Jobs"
            value={employerJobs.length}
            icon={BriefcaseBusiness}
          />

          <StatCard
            title="Open Jobs"
            value={activeCount}
            icon={CheckCircle}
          />

        </div>

        {/* FILTER SECTION */}

        <section className="mb-5 rounded-xl border border-border bg-surface p-4 shadow-sm">

          {/* STATUS TABS */}

          <div className="flex flex-wrap gap-2 border-b border-border pb-4">
            {tabs.map((tab) => {
              const count =
                tab === "All Jobs"
                  ? employerJobs.length
                  : tab === "Open"
                    ? activeCount
                    : closedCount;

              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                    activeTab === tab
                      ? "bg-primary text-primary-foreground"
                      : "bg-surface-secondary text-foreground-secondary hover:bg-border"
                  }`}
                >
                  {tab} ({count})
                </button>
              );
            })}
          </div>

          {/* SEARCH AND SHIFT FILTER */}

          <div className="grid grid-cols-1 gap-3 pt-4 md:grid-cols-2">

            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by job type, description or location..."
                className="w-full rounded-lg border border-input bg-background py-3 pl-10 pr-4 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <select
              value={shiftFilter}
              onChange={(event) => setShiftFilter(event.target.value)}
              className="rounded-lg border border-input bg-background px-3 py-3 text-sm outline-none focus:border-primary"
            >
              <option value="All">All Shifts</option>
              <option value="MORNING">Morning</option>
              <option value="EVENING">Evening</option>
              <option value="NIGHT">Night</option>
              <option value="FULL_DAY">Full Day</option>
            </select>

          </div>
        </section>

        {/* ACTION ERROR */}

        {actionError && (
          <div className="mb-4 rounded-lg border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger">
            {actionError}
          </div>
        )}

        {/* JOBS TABLE */}

        <section className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm">

          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left">

              <thead className="bg-surface-secondary text-xs font-semibold uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-5 py-4">Job Type & Description</th>
                  <th className="px-5 py-4">Location</th>
                  <th className="px-5 py-4">Salary Range</th>
                  <th className="px-5 py-4">Shift</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border">

                {filteredJobs.map((job) => (
                  <tr
                    key={job.id}
                    className="transition hover:bg-surface-secondary/60"
                  >

                    {/* JOB DETAILS */}

                    <td className="px-5 py-5">
                      <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                          <BriefcaseBusiness size={20} />
                        </div>

                        <div className="max-w-sm">
                          <p className="text-sm font-semibold">
                            {formatLabel(job.jobType)}
                          </p>

                          <p className="mt-1 text-xs leading-relaxed text-muted line-clamp-2">
                            {job.description || "No description provided"}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* LOCATION */}

                    <td className="px-5 py-5">
                      <div className="flex items-start gap-2">
                        <MapPin
                          size={15}
                          className="mt-0.5 shrink-0 text-muted"
                        />

                        <p className="max-w-[200px] text-sm">
                          {formatLocation(job.location)}
                        </p>
                      </div>
                    </td>

                    {/* SALARY */}

                    <td className="whitespace-nowrap px-5 py-5">
                      <p className="text-sm font-semibold text-success">
                        {formatSalary(
                          job.minSalary,
                          job.maxSalary
                        )}
                      </p>
                    </td>

                    {/* SHIFT */}

                    <td className="px-5 py-5">
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-border bg-surface-secondary px-3 py-1.5 text-xs font-medium">
                        <Clock size={13} />
                        {formatLabel(job.shiftType)}
                      </span>
                    </td>

                    {/* STATUS */}

                    <td className="px-5 py-5">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                          job.status === "OPEN"
                            ? "bg-success/10 text-success"
                            : "bg-surface-secondary text-muted"
                        }`}
                      >
                        {formatLabel(job.status)}
                      </span>
                    </td>

                    {/* ACTIONS */}

                    <td className="px-5 py-5">
                      <div className="flex items-center gap-2">

                        <button
                          onClick={() => handleViewApplications(job)}
                          title="View applicants"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-medium transition hover:bg-surface-secondary"
                        >
                          <Eye size={15} />
                          Applicants
                        </button>

                        {job.status === "OPEN" && (
                          <button
                            onClick={() => handleCloseJob(job.id)}
                            disabled={actionLoading === `close-${job.id}`}
                            title="Close job"
                            className="rounded-lg p-2 text-danger transition hover:bg-danger/10 disabled:opacity-50"
                          >
                            {actionLoading === `close-${job.id}` ? (
                              <LoaderCircle
                                size={17}
                                className="animate-spin"
                              />
                            ) : (
                              <Ban size={17} />
                            )}
                          </button>
                        )}

                      </div>
                    </td>

                  </tr>
                ))}

                {/* EMPTY STATE */}

                {filteredJobs.length === 0 && (
                  <tr>
                    <td colSpan="6" className="px-5 py-16 text-center">
                      <BriefcaseBusiness
                        size={38}
                        className="mx-auto mb-3 text-muted"
                      />

                      <p className="font-semibold">
                        No jobs found
                      </p>

                      <p className="mt-1 text-sm text-muted">
                        {employerJobs.length === 0
                          ? "You haven't posted any jobs yet."
                          : "Try changing your search or filters."}
                      </p>

                      {employerJobs.length === 0 && (
                        <button
                          onClick={() =>
                            navigate("/employer/jobs/create")
                          }
                          className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
                        >
                          Post Your First Job
                        </button>
                      )}
                    </td>
                  </tr>
                )}

              </tbody>
            </table>
          </div>

          {/* TABLE FOOTER */}

          <div className="border-t border-border px-5 py-4 text-sm text-muted">
            Showing {filteredJobs.length} of {employerJobs.length} jobs
          </div>

        </section>
      </main>

      {/* APPLICATIONS MODAL */}

      {selectedJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

          <div className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-xl">

            {/* MODAL HEADER */}

            <div className="flex items-start justify-between gap-4 border-b border-border p-5">
              <div>
                <h2 className="text-lg font-bold">
                  Job Applications
                </h2>

                <p className="mt-1 text-sm text-muted">
                  {formatLabel(selectedJob.jobType)} · Job #{selectedJob.id}
                </p>
              </div>

              <button
                onClick={() => {
                  setSelectedJob(null);
                  setApplications([]);
                }}
                className="rounded-lg p-2 text-muted transition hover:bg-surface-secondary hover:text-foreground"
              >
                <X size={20} />
              </button>
            </div>

            {/* MODAL BODY */}

            <div className="overflow-y-auto p-5">

              {applicationsStatus === "loading" && (
                <div className="flex items-center justify-center gap-3 py-12 text-muted">
                  <LoaderCircle
                    size={21}
                    className="animate-spin"
                  />
                  Loading applications...
                </div>
              )}

              {applicationsStatus === "failed" && (
                <div className="py-10 text-center">
                  <p className="text-sm text-danger">
                    {applicationsError}
                  </p>

                  <button
                    onClick={() => handleViewApplications(selectedJob)}
                    className="mt-3 text-sm font-semibold text-primary"
                  >
                    Try again
                  </button>
                </div>
              )}

              {applicationsStatus === "succeeded" &&
                applications.length === 0 && (
                  <div className="py-12 text-center">
                    <Users
                      size={36}
                      className="mx-auto mb-3 text-muted"
                    />

                    <p className="font-semibold">
                      No applications yet
                    </p>

                    <p className="mt-1 text-sm text-muted">
                      Applicants will appear here when someone applies.
                    </p>
                  </div>
                )}

              {applicationsStatus === "succeeded" &&
                applications.length > 0 && (
                  <div className="space-y-3">

                    <p className="mb-4 text-sm text-muted">
                      {applications.length} application(s)
                    </p>

                    {applications.map((application) => (
                      <div
                        key={application.id}
                        className="rounded-lg border border-border p-4"
                      >

                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

                          <div>
                            <p className="font-semibold">
                              {application.employee?.username ||
                                "Unknown applicant"}
                            </p>

                            <p className="mt-1 text-xs text-muted">
                              Application #{application.id}
                            </p>

                            <span
                              className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                                application.status === "ACCEPTED"
                                  ? "bg-success/10 text-success"
                                  : application.status === "REJECTED"
                                    ? "bg-danger/10 text-danger"
                                    : "bg-surface-secondary text-muted"
                              }`}
                            >
                              {formatLabel(application.status)}
                            </span>
                          </div>

                          {/* APPLICATION ACTIONS */}

                          {application.status === "APPLIED" && (
                            <div className="flex gap-2">

                              <button
                                onClick={() =>
                                  handleApplicationAction(
                                    application.id,
                                    "accept"
                                  )
                                }
                                disabled={actionLoading !== null}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-success px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
                              >
                                {actionLoading ===
                                `accept-${application.id}` ? (
                                  <LoaderCircle
                                    size={14}
                                    className="animate-spin"
                                  />
                                ) : (
                                  <CheckCircle size={14} />
                                )}
                                Accept
                              </button>

                              <button
                                onClick={() =>
                                  handleApplicationAction(
                                    application.id,
                                    "reject"
                                  )
                                }
                                disabled={actionLoading !== null}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-danger/30 px-3 py-2 text-xs font-semibold text-danger hover:bg-danger/10 disabled:opacity-50"
                              >
                                {actionLoading ===
                                `reject-${application.id}` ? (
                                  <LoaderCircle
                                    size={14}
                                    className="animate-spin"
                                  />
                                ) : (
                                  <XCircle size={14} />
                                )}
                                Reject
                              </button>

                            </div>
                          )}

                        </div>
                      </div>
                    ))}

                  </div>
                )}

              {actionError && (
                <p className="mt-4 rounded-lg bg-danger/5 p-3 text-sm text-danger">
                  {actionError}
                </p>
              )}

            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Reusable statistic card
function StatCard({ title, value, icon: Icon }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-muted">{title}</p>

        <div className="rounded-lg bg-primary/10 p-2 text-primary">
          <Icon size={20} />
        </div>
      </div>

      <h2 className="mt-3 text-3xl font-bold tracking-tight">
        {value}
      </h2>
    </div>
  );
}

export default ManageJobs;
