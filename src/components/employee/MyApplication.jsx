
import React, { useEffect, useMemo, useState } from "react";
import {
  BriefcaseBusiness,
  CheckCircle2,
  Clock3,
  XCircle,
  Search,
  MapPin,
  IndianRupee,
  Building2,
  Eye,
  FileText,
  RefreshCw,
  AlertCircle,
  ChevronDown,
} from "lucide-react";

import { useDispatch, useSelector } from "react-redux";
import { fetchMyApplications } from "../../features/jobs/jobSlice";

// Format enum values like FULL_DAY into Full Day
const formatLabel = (value) => {
  if (!value) return "Not specified";

  return value
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

// Format job location from the backend Location object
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

// Format salary range
const formatSalary = (minSalary, maxSalary) => {
  const formatAmount = (amount) =>
    Number(amount).toLocaleString("en-IN");

  if (minSalary == null && maxSalary == null) {
    return "Salary not specified";
  }

  if (minSalary != null && maxSalary != null) {
    return `₹${formatAmount(minSalary)} - ₹${formatAmount(maxSalary)}`;
  }

  if (minSalary != null) {
    return `From ₹${formatAmount(minSalary)}`;
  }

  return `Up to ₹${formatAmount(maxSalary)}`;
};

const applicationStatusConfig = {
  APPLIED: {
    label: "Applied",
    icon: Clock3,
    classes: "bg-primary/10 text-primary border-primary/20",
  },
  ACCEPTED: {
    label: "Accepted",
    icon: CheckCircle2,
    classes: "bg-success/10 text-success border-success/20",
  },
  REJECTED: {
    label: "Rejected",
    icon: XCircle,
    classes: "bg-danger/10 text-danger border-danger/20",
  },
};

function StatusBadge({ status }) {
  const config =
    applicationStatusConfig[status] || applicationStatusConfig.APPLIED;

  const StatusIcon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold whitespace-nowrap ${config.classes}`}
    >
      <StatusIcon size={14} />
      {config.label}
    </span>
  );
}

function JobStatusBadge({ status }) {
  const isOpen = status === "OPEN";

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
        isOpen
          ? "bg-success/10 text-success"
          : "bg-surface-secondary text-muted"
      }`}
    >
      {isOpen ? "Job Open" : "Job Closed"}
    </span>
  );
}

function SummaryCard({ title, value, description, icon: Icon, color }) {
  return (
    <div className="bg-surface border border-border rounded-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm font-medium text-muted">{title}</p>

        <div className={`p-2.5 rounded-lg ${color}`}>
          <Icon size={21} />
        </div>
      </div>

      <h2 className="text-2xl font-bold text-foreground">{value}</h2>

      <p className="text-xs text-muted mt-1">{description}</p>
    </div>
  );
}

function ApplicationCard({ application }) {
  const [showDetails, setShowDetails] = useState(false);

  const job = application.jobPost;
  const employer = application.employer;

  const location = formatLocation(job?.location);

  const salary = formatSalary(
    job?.minSalary,
    job?.maxSalary
  );

  const isAccepted = application.status === "ACCEPTED";
  const isRejected = application.status === "REJECTED";

  return (
    <article className="bg-surface border border-border rounded-xl p-5 hover:border-primary/40 transition-colors">
      {/* Job and employer information */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Building2 size={24} />
          </div>

          <div className="min-w-0">
            <h3 className="font-semibold text-foreground text-base">
              {formatLabel(job?.jobType)}
            </h3>

            <p className="text-sm text-muted mt-1">
              {employer?.username || "Employer"}
            </p>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-xs text-muted">
              <span className="flex items-center gap-1">
                <MapPin size={13} />
                {location}
              </span>

              <span className="flex items-center gap-1">
                <BriefcaseBusiness size={13} />
                Application #{application.id}
              </span>
            </div>
          </div>
        </div>

        <StatusBadge status={application.status} />
      </div>

      {/* Salary and shift */}
      <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-border">
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-success/10 text-success px-3 py-1.5 text-sm font-semibold">
          <IndianRupee size={15} />
          {salary}
        </span>

        <span className="rounded-lg bg-surface-secondary text-muted px-3 py-1.5 text-xs">
          {formatLabel(job?.shiftType)}
        </span>

        <span className="rounded-lg bg-surface-secondary text-muted px-3 py-1.5 text-xs">
          {formatLabel(job?.jobType)}
        </span>

        <JobStatusBadge status={job?.status} />
      </div>

      {/* Application status message */}
      <div
        className={`mt-4 rounded-lg border p-3 flex items-start gap-2.5 ${
          isRejected
            ? "bg-danger/5 border-danger/20"
            : isAccepted
              ? "bg-success/5 border-success/20"
              : "bg-surface-secondary border-border"
        }`}
      >
        {isRejected ? (
          <AlertCircle
            size={18}
            className="text-danger shrink-0 mt-0.5"
          />
        ) : isAccepted ? (
          <CheckCircle2
            size={18}
            className="text-success shrink-0 mt-0.5"
          />
        ) : (
          <Clock3
            size={18}
            className="text-primary shrink-0 mt-0.5"
          />
        )}

        <p className="text-sm text-foreground">
          {isAccepted
            ? "Your application has been accepted by the employer."
            : isRejected
              ? "Your application was rejected by the employer."
              : "Your application has been submitted and is waiting for the employer's response."}
        </p>
      </div>

      {/* Additional details */}
      {showDetails && (
        <div className="mt-4 rounded-lg bg-background border border-border p-4 space-y-3">
          <h4 className="font-semibold text-sm text-foreground">
            Application Details
          </h4>

          <div>
            <p className="text-xs text-muted">Job Description</p>
            <p className="text-sm text-foreground mt-1 whitespace-pre-wrap">
              {job?.description || "No description provided."}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <p className="text-xs text-muted">Job Type</p>
              <p className="text-sm text-foreground mt-1">
                {formatLabel(job?.jobType)}
              </p>
            </div>

            <div>
              <p className="text-xs text-muted">Shift</p>
              <p className="text-sm text-foreground mt-1">
                {formatLabel(job?.shiftType)}
              </p>
            </div>

            <div>
              <p className="text-xs text-muted">Employer</p>
              <p className="text-sm text-foreground mt-1">
                {employer?.username || "Not available"}
              </p>
            </div>

            <div>
              <p className="text-xs text-muted">Job ID</p>
              <p className="text-sm text-foreground mt-1">
                {job?.id ?? "Not available"}
              </p>
            </div>

            <div>
              <p className="text-xs text-muted">Application ID</p>
              <p className="text-sm text-foreground mt-1">
                {application.id}
              </p>
            </div>

            <div>
              <p className="text-xs text-muted">Job Status</p>
              <p className="text-sm text-foreground mt-1">
                {formatLabel(job?.status)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between gap-3 mt-4">
        <button
          onClick={() => setShowDetails((previous) => !previous)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border text-foreground text-sm font-medium hover:bg-surface-secondary transition-colors"
        >
          <Eye size={16} />
          {showDetails ? "Hide Details" : "View Details"}
        </button>

        <span className="text-xs text-muted">
          Application #{application.id}
        </span>
      </div>
    </article>
  );
}

export default function MyApplications() {
  const dispatch = useDispatch();

  const {
    applications = [],
    applicationsStatus,
    applicationsError,
    error,
  } = useSelector((state) => state.jobs);

  const [activeFilter, setActiveFilter] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("default");

  // Fetch applications when the page loads
  useEffect(() => {
    dispatch(fetchMyApplications());
  }, [dispatch]);

  // Summary counts
  const counts = useMemo(() => {
    return {
      total: applications.length,

      applied: applications.filter(
        (application) => application.status === "APPLIED"
      ).length,

      accepted: applications.filter(
        (application) => application.status === "ACCEPTED"
      ).length,

      rejected: applications.filter(
        (application) => application.status === "REJECTED"
      ).length,
    };
  }, [applications]);

  // Filtering, searching and sorting
  const filteredApplications = useMemo(() => {
    let result = [...applications];

    if (activeFilter !== "ALL") {
      result = result.filter(
        (application) => application.status === activeFilter
      );
    }

    const query = searchTerm.toLowerCase().trim();

    if (query) {
      result = result.filter((application) => {
        const job = application.jobPost;
        const employer = application.employer;

        const location = formatLocation(job?.location);

        return (
          formatLabel(job?.jobType).toLowerCase().includes(query) ||
          (job?.description || "").toLowerCase().includes(query) ||
          (employer?.username || "").toLowerCase().includes(query) ||
          location.toLowerCase().includes(query)
        );
      });
    }

    if (sortBy === "salary-high") {
      result.sort(
        (a, b) =>
          (b.jobPost?.maxSalary || 0) -
          (a.jobPost?.maxSalary || 0)
      );
    } else if (sortBy === "salary-low") {
      result.sort(
        (a, b) =>
          (a.jobPost?.minSalary || 0) -
          (b.jobPost?.minSalary || 0)
      );
    } else if (sortBy === "job-type") {
      result.sort((a, b) =>
        formatLabel(a.jobPost?.jobType).localeCompare(
          formatLabel(b.jobPost?.jobType)
        )
      );
    }

    return result;
  }, [applications, activeFilter, searchTerm, sortBy]);

  const handleRefresh = () => {
    dispatch(fetchMyApplications());
  };

  const filters = [
    { label: "All Applications", value: "ALL", count: counts.total },
    { label: "Applied", value: "APPLIED", count: counts.applied },
    { label: "Accepted", value: "ACCEPTED", count: counts.accepted },
    { label: "Rejected", value: "REJECTED", count: counts.rejected },
  ];

  const isLoading =
    applicationsStatus === "loading" ||
    applicationsStatus === "pending";

  const errorMessage = applicationsError || error;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-16">
        {/* Page heading */}
        <section className="mb-7">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm text-muted mb-2">
                Home / Employee / My Applications
              </p>

              <h1 className="text-3xl font-bold text-foreground">
                My Applications
              </h1>

              <p className="text-muted mt-2 text-sm">
                Track your job applications and check employer responses.
              </p>
            </div>

            <button
              onClick={handleRefresh}
              disabled={isLoading}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-border text-foreground text-sm font-medium hover:bg-surface-secondary disabled:opacity-50 transition-colors"
            >
              <RefreshCw
                size={16}
                className={isLoading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>
        </section>

        {/* Summary cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-7">
          <SummaryCard
            title="Total Applications"
            value={counts.total}
            description="Jobs you have applied for"
            icon={BriefcaseBusiness}
            color="bg-primary/10 text-primary"
          />

          <SummaryCard
            title="Applied"
            value={counts.applied}
            description="Waiting for employer response"
            icon={Clock3}
            color="bg-warning/10 text-warning"
          />

          <SummaryCard
            title="Accepted"
            value={counts.accepted}
            description="Applications accepted"
            icon={CheckCircle2}
            color="bg-success/10 text-success"
          />

          <SummaryCard
            title="Rejected"
            value={counts.rejected}
            description="Applications rejected"
            icon={XCircle}
            color="bg-danger/10 text-danger"
          />
        </section>

        {/* Filters and search */}
        <section className="bg-surface border border-border rounded-xl p-4 mb-6">
          <div className="flex flex-col gap-4">
            <div className="flex gap-2 overflow-x-auto pb-1">
              {filters.map((filter) => (
                <button
                  key={filter.value}
                  onClick={() => setActiveFilter(filter.value)}
                  className={`whitespace-nowrap px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    activeFilter === filter.value
                      ? "bg-primary text-primary-foreground"
                      : "bg-surface-secondary text-muted hover:text-foreground"
                  }`}
                >
                  {filter.label} ({filter.count})
                </button>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
                />

                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search job type, employer or location..."
                  className="w-full h-11 pl-10 pr-4 rounded-lg border border-input bg-background text-foreground placeholder:text-muted outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>

              <div className="relative sm:w-56">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full h-11 px-3 pr-9 rounded-lg border border-input bg-background text-foreground outline-none focus:ring-2 focus:ring-primary/20 appearance-none"
                >
                  <option value="default">Default Order</option>
                  <option value="salary-high">Highest Salary</option>
                  <option value="salary-low">Lowest Salary</option>
                  <option value="job-type">Job Type A-Z</option>
                </select>

                <ChevronDown
                  size={17}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Applications */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-foreground">
              Your Applications
            </h2>

            <span className="text-sm text-muted">
              {filteredApplications.length} results
            </span>
          </div>

          {/* Loading */}
          {isLoading && (
            <div className="bg-surface border border-border rounded-xl p-10 text-center">
              <RefreshCw
                size={28}
                className="mx-auto text-primary animate-spin mb-3"
              />
              <p className="text-sm text-muted">
                Loading your applications...
              </p>
            </div>
          )}

          {/* Error */}
          {!isLoading && applicationsStatus === "failed" && (
            <div className="bg-surface border border-danger/20 rounded-xl p-10 text-center">
              <AlertCircle
                size={28}
                className="mx-auto text-danger mb-3"
              />

              <h3 className="font-semibold text-foreground">
                Failed to load applications
              </h3>

              <p className="text-sm text-muted mt-2">
                {errorMessage || "Something went wrong. Please try again."}
              </p>

              <button
                onClick={handleRefresh}
                className="mt-4 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium"
              >
                Try Again
              </button>
            </div>
          )}

          {/* Application list */}
          {!isLoading &&
            applicationsStatus !== "failed" &&
            filteredApplications.length > 0 && (
              <div className="space-y-4">
                {filteredApplications.map((application) => (
                  <ApplicationCard
                    key={application.id}
                    application={application}
                  />
                ))}
              </div>
            )}

          {/* Empty state */}
          {!isLoading &&
            applicationsStatus !== "failed" &&
            filteredApplications.length === 0 && (
              <div className="bg-surface border border-border rounded-xl p-10 text-center">
                <div className="w-14 h-14 mx-auto rounded-full bg-surface-secondary flex items-center justify-center text-muted mb-4">
                  <FileText size={26} />
                </div>

                <h3 className="font-semibold text-foreground">
                  {applications.length === 0
                    ? "No applications yet"
                    : "No applications found"}
                </h3>

                <p className="text-sm text-muted mt-2">
                  {applications.length === 0
                    ? "Jobs you apply for will appear here."
                    : "Try changing your filters or search for another application."}
                </p>

                {(activeFilter !== "ALL" || searchTerm) && (
                  <button
                    onClick={() => {
                      setActiveFilter("ALL");
                      setSearchTerm("");
                    }}
                    className="mt-4 text-sm font-semibold text-primary hover:underline"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            )}
        </section>
      </main>
    </div>
  );
}
