import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  MapPin,
  Bookmark,
  BriefcaseBusiness,
  Clock,
  SlidersHorizontal,
  X,
  Store,
  Package,
  Truck,
  Shield,
  Building2,
  LoaderCircle,
} from "lucide-react";

import { useDispatch, useSelector } from "react-redux";
import {
  fetchJobs,
  fetchMyApplications,
  applyToJob,
  resetApplyStatus,
} from "../../features/jobs/jobSlice";

const popularRoles = [
  "CASHIER",
  "HELPER",
  "DELIVERY",
  "SALES",
  "CLEANING",
  "SECURITY",
  "LOADER",
];

const cities = ["Mohali", "Chandigarh", "Panchkula", "Ludhiana"];

const salaryRanges = [
  { label: "₹12,000 - ₹18,000", min: 12000, max: 18000 },
  { label: "₹18,000 - ₹25,000", min: 18000, max: 25000 },
  { label: "₹25,000 - ₹35,000", min: 25000, max: 35000 },
  { label: "₹35,000+", min: 35000, max: Infinity },
];

const shifts = [
  { name: "MORNING", label: "Morning" },
  { name: "EVENING", label: "Evening" },
  { name: "NIGHT", label: "Night" },
  { name: "FULL_DAY", label: "Full Day" },
];

const jobIcons = {
  CASHIER: Store,
  HELPER: Package,
  LOADER: Package,
  DELIVERY: Truck,
  SALES: BriefcaseBusiness,
  CLEANING: Building2,
  SECURITY: Shield,
  OTHER: BriefcaseBusiness,
};

const formatLabel = (value = "") =>
  value
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

const formatSalary = (amount) => Number(amount || 0).toLocaleString("en-IN");

function getJobLocation(location = {}) {
  return [location.area, location.city, location.state, location.pincode]
    .filter(Boolean)
    .join(", ");
}

function JobDiscovery() {
  const dispatch = useDispatch();

  const {
    jobs,
    fetchJobsStatus,
    fetchJobsError,
    applications,
    applicationsStatus,
    appliedJobIds,
    applyStatus,
    applyError,
  } = useSelector((state) => state.jobs);

  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [selectedRole, setSelectedRole] = useState("");
  const [selectedCity, setSelectedCity] = useState("All");
  const [selectedSalaries, setSelectedSalaries] = useState([]);
  const [selectedShifts, setSelectedShifts] = useState([]);
  const [sortBy, setSortBy] = useState("Best Match");

  const [savedJobs, setSavedJobs] = useState([]);
  const [activeTab, setActiveTab] = useState("Explore Jobs");
  const [selectedJob, setSelectedJob] = useState(null);

  useEffect(() => {
    dispatch(fetchJobs());
    dispatch(fetchMyApplications());
  }, [dispatch]);

  // FILTER AND SORT JOBS
  const filteredJobs = useMemo(() => {
    let result = [...jobs];

    // Search by job category, employer, description and location
    if (search.trim()) {
      const query = search.toLowerCase();

      result = result.filter((job) => {
        const employer = job.employer?.username || "";
        const jobLocation = getJobLocation(job.location);

        return (
          job.jobType?.toLowerCase().includes(query) ||
          employer.toLowerCase().includes(query) ||
          job.description?.toLowerCase().includes(query) ||
          jobLocation.toLowerCase().includes(query)
        );
      });
    }

    // Popular role filter
    if (selectedRole) {
      result = result.filter((job) => job.jobType === selectedRole);
    }

    // Locality search
    if (location.trim()) {
      const query = location.toLowerCase();

      result = result.filter((job) => {
        const jobLocation = getJobLocation(job.location);
        return jobLocation.toLowerCase().includes(query);
      });
    }

    // City filter
    if (selectedCity !== "All") {
      result = result.filter(
        (job) =>
          job.location?.city?.toLowerCase() === selectedCity.toLowerCase(),
      );
    }

    // Salary filter
    if (selectedSalaries.length > 0) {
      result = result.filter((job) =>
        selectedSalaries.some((index) => {
          const range = salaryRanges[index];

          return job.maxSalary >= range.min && job.minSalary <= range.max;
        }),
      );
    }

    // Shift filter
    if (selectedShifts.length > 0) {
      result = result.filter((job) => selectedShifts.includes(job.shiftType));
    }

    // Saved jobs tab
    if (activeTab === "Saved Jobs") {
      result = result.filter((job) => savedJobs.includes(job.id));
    }

    // Applications tab
    if (activeTab === "My Applications") {
      result = result.filter((job) => appliedJobIds.includes(job.id));
    }

    if (sortBy === "Highest Pay") {
      result.sort((a, b) => b.maxSalary - a.maxSalary);
    }

    return result;
  }, [
    jobs,
    search,
    location,
    selectedRole,
    selectedCity,
    selectedSalaries,
    selectedShifts,
    activeTab,
    savedJobs,
    appliedJobIds,
    sortBy,
  ]);

  const toggleSalary = (index) => {
    setSelectedSalaries((previous) =>
      previous.includes(index)
        ? previous.filter((item) => item !== index)
        : [...previous, index],
    );
  };

  const toggleShift = (shift) => {
    setSelectedShifts((previous) =>
      previous.includes(shift)
        ? previous.filter((item) => item !== shift)
        : [...previous, shift],
    );
  };

  const toggleSaved = (id) => {
    setSavedJobs((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id],
    );
  };

  const resetFilters = () => {
    setSearch("");
    setLocation("");
    setSelectedRole("");
    setSelectedCity("All");
    setSelectedSalaries([]);
    setSelectedShifts([]);
    setSortBy("Best Match");
  };

  const handleSearch = (event) => {
    event.preventDefault();
    setActiveTab("Explore Jobs");
  };

  const handleApply = async (jobId) => {
    try {
      await dispatch(applyToJob(jobId)).unwrap();
      setSelectedJob(null);
      dispatch(fetchMyApplications());
    } catch (error) {
      // The error is displayed from Redux state below.
    }
  };

  const getJobIcon = (jobType) => {
    return jobIcons[jobType] || BriefcaseBusiness;
  };

  const renderJobCard = (job) => {
    const JobIcon = getJobIcon(job.jobType);
    const isSaved = savedJobs.includes(job.id);
    const isApplied = appliedJobIds.includes(job.id);
    const isOpen = job.status === "OPEN";

    return (
      <article
        key={job.id}
        className="group flex flex-col justify-between rounded-xl border border-border bg-surface p-5 shadow-sm transition hover:border-primary/40 hover:shadow-md"
      >
        <div>
          {/* JOB CATEGORY AND EMPLOYER */}
          <div className="mb-4 flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <JobIcon size={23} />
              </div>

              <div className="min-w-0">
                <h3 className="text-sm font-bold leading-5 transition group-hover:text-primary sm:text-base">
                  {formatLabel(job.jobType)}
                </h3>

                <p className="mt-1 truncate text-xs font-semibold text-foreground-secondary">
                  {job.employer?.username || "Employer"}
                </p>

                <p className="mt-1 flex items-center gap-1 text-xs text-muted">
                  <MapPin size={13} />
                  {getJobLocation(job.location) || "Location not provided"}
                </p>
              </div>
            </div>

            <button
              onClick={() => toggleSaved(job.id)}
              title={isSaved ? "Remove saved job" : "Save job"}
              className={`shrink-0 rounded-lg p-2 transition ${
                isSaved
                  ? "bg-primary/10 text-primary"
                  : "text-muted hover:bg-surface-secondary hover:text-primary"
              }`}
            >
              <Bookmark size={19} fill={isSaved ? "currentColor" : "none"} />
            </button>
          </div>

          {/* SALARY AND SHIFT */}
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="rounded-lg border border-success/20 bg-success/10 px-2.5 py-1.5 text-sm font-bold text-success">
              ₹{formatSalary(job.minSalary)} - ₹{formatSalary(job.maxSalary)}
              <span className="ml-1 text-[10px] font-medium">/ month</span>
            </span>

            <span className="rounded-full bg-warning/10 px-3 py-1.5 text-xs font-semibold text-warning">
              {formatLabel(job.shiftType)}
            </span>

            <span
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                isOpen
                  ? "bg-success/10 text-success"
                  : "bg-danger/10 text-danger"
              }`}
            >
              {formatLabel(job.status)}
            </span>
          </div>

          {/* DESCRIPTION */}
          <p className="line-clamp-3 text-sm leading-relaxed text-foreground-secondary">
            {job.description}
          </p>
        </div>

        {/* CARD FOOTER */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <span className="text-[11px] text-muted">Job ID: {job.id}</span>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setSelectedJob(job)}
              className="rounded-lg border border-border px-3 py-2 text-xs font-semibold transition hover:bg-surface-secondary"
            >
              View Details
            </button>

            <button
              onClick={() => handleApply(job.id)}
              disabled={isApplied || !isOpen || applyStatus === "loading"}
              className="rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isApplied ? "Applied" : !isOpen ? "Closed" : "Apply Now"}
            </button>
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* HERO SEARCH SECTION */}
      <section className="border-b border-border bg-surface py-9">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
          <div className="mb-6 max-w-3xl">
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Find your next opportunity.
            </h1>

            <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">
              Discover local jobs and opportunities around your neighborhood.
            </p>
          </div>

          {/* SEARCH FORM */}
          <form
            onSubmit={handleSearch}
            className="grid grid-cols-1 gap-2 rounded-xl border border-input bg-background p-2 shadow-sm md:grid-cols-[1fr_1fr_auto]"
          >
            <div className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-surface-secondary">
              <Search size={22} className="shrink-0 text-muted" />

              <div className="min-w-0 flex-1">
                <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-muted">
                  Role or Skill
                </label>

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cashier, helper, delivery..."
                  className="w-full border-0 bg-transparent p-0 text-sm font-semibold outline-none placeholder:font-normal placeholder:text-muted focus:ring-0"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-lg border-t border-border px-3 py-2 hover:bg-surface-secondary md:border-l md:border-t-0">
              <MapPin size={22} className="shrink-0 text-primary" />

              <div className="min-w-0 flex-1">
                <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-muted">
                  Locality or City
                </label>

                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Enter your area or city..."
                  className="w-full border-0 bg-transparent p-0 text-sm font-semibold outline-none placeholder:font-normal placeholder:text-muted focus:ring-0"
                />
              </div>
            </div>

            <button
              type="submit"
              className="flex items-center justify-center gap-2 rounded-lg bg-primary px-8 py-3 text-sm font-bold text-primary-foreground transition hover:bg-primary-hover"
            >
              <Search size={18} />
              Search Jobs
            </button>
          </form>

          {/* POPULAR ROLES */}
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-semibold text-muted">
              Popular Roles:
            </span>

            {popularRoles.map((role) => (
              <button
                key={role}
                onClick={() => {
                  setSelectedRole(selectedRole === role ? "" : role);
                  setActiveTab("Explore Jobs");
                }}
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                  selectedRole === role
                    ? "border-primary bg-primary text-white"
                    : "border-border bg-background text-foreground-secondary hover:border-primary hover:text-primary"
                }`}
              >
                {formatLabel(role)}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <main className="mx-auto max-w-[1600px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* FILTER SIDEBAR */}
          <aside className="rounded-xl border border-border bg-surface p-5 shadow-sm lg:sticky lg:top-24 lg:col-span-4 xl:col-span-3">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div className="flex items-center gap-2">
                <SlidersHorizontal size={19} className="text-primary" />
                <h2 className="font-bold">Filters</h2>
              </div>

              <button
                onClick={resetFilters}
                className="text-xs font-semibold text-primary hover:underline"
              >
                Reset All
              </button>
            </div>

            <div className="space-y-6 pt-5">
              {/* CITY */}
              <div>
                <h3 className="mb-3 text-xs font-bold uppercase tracking-wide">
                  City
                </h3>

                <div className="grid grid-cols-2 gap-2">
                  {cities.map((city) => (
                    <button
                      key={city}
                      onClick={() => {
                        setSelectedCity(city);
                        setLocation("");
                      }}
                      className={`rounded-lg border px-2 py-2 text-xs font-semibold transition ${
                        selectedCity === city
                          ? "border-primary bg-primary text-white"
                          : "border-border bg-background text-foreground-secondary hover:border-primary"
                      }`}
                    >
                      {city}
                    </button>
                  ))}

                  <button
                    onClick={() => {
                      setSelectedCity("All");
                      setLocation("");
                    }}
                    className={`rounded-lg border px-2 py-2 text-xs font-semibold transition ${
                      selectedCity === "All"
                        ? "border-primary bg-primary text-white"
                        : "border-border bg-background text-foreground-secondary hover:border-primary"
                    }`}
                  >
                    All Cities
                  </button>
                </div>

                <p className="mt-3 flex items-center gap-2 text-xs text-muted">
                  <MapPin size={14} />
                  Choose where you want to work
                </p>
              </div>

              {/* SALARY */}
              <div className="border-t border-border pt-5">
                <h3 className="mb-3 text-xs font-bold uppercase tracking-wide">
                  Monthly Salary
                </h3>

                <div className="space-y-3">
                  {salaryRanges.map((range, index) => (
                    <label
                      key={range.label}
                      className="flex cursor-pointer items-center gap-2.5 text-sm text-foreground-secondary"
                    >
                      <input
                        type="checkbox"
                        checked={selectedSalaries.includes(index)}
                        onChange={() => toggleSalary(index)}
                        className="h-4 w-4 rounded accent-primary"
                      />

                      <span>{range.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* SHIFTS */}
              <div className="border-t border-border pt-5">
                <h3 className="mb-3 text-xs font-bold uppercase tracking-wide">
                  Shift
                </h3>

                <div className="space-y-3">
                  {shifts.map((shift) => (
                    <label
                      key={shift.name}
                      className="flex cursor-pointer items-center gap-2.5"
                    >
                      <input
                        type="checkbox"
                        checked={selectedShifts.includes(shift.name)}
                        onChange={() => toggleShift(shift.name)}
                        className="h-4 w-4 rounded accent-primary"
                      />

                      <span className="text-sm font-medium">{shift.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* JOB RESULTS */}
          <section className="min-w-0 lg:col-span-8 xl:col-span-9">
            <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-bold">
                    {activeTab === "Explore Jobs"
                      ? "Available Jobs"
                      : activeTab}
                  </h2>

                  <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary">
                    {filteredJobs.length} Found
                  </span>
                </div>

                <p className="mt-1 text-xs text-muted sm:text-sm">
                  Opportunities matching your selected preferences.
                </p>
              </div>
              {/* <div className="mb-5 flex flex-wrap gap-2">
                {["Explore Jobs", "Saved Jobs", "My Applications"].map(
                  (tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
                        activeTab === tab
                          ? "bg-primary text-white"
                          : "border border-border bg-surface text-foreground-secondary hover:border-primary"
                      }`}
                    >
                      {tab}
                    </button>
                  ),
                )}
              </div> */}
              <div className="flex items-center gap-2">
                <span className="whitespace-nowrap text-xs text-muted">
                  Sort by:
                </span>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="rounded-lg border border-input bg-surface px-3 py-2 text-xs font-semibold outline-none focus:border-primary"
                >
                  <option>Best Match</option>
                  <option>Highest Pay</option>
                </select>
              </div>
            </div>

            {/* LOADING */}
            {fetchJobsStatus === "loading" && (
              <div className="flex items-center justify-center gap-3 rounded-xl border border-border bg-surface py-16 text-sm text-muted">
                <LoaderCircle className="animate-spin" size={20} />
                Loading jobs...
              </div>
            )}

            {/* ERROR */}
            {fetchJobsStatus === "failed" && (
              <div className="rounded-xl border border-danger/20 bg-surface p-6 text-center">
                <p className="font-semibold text-danger">
                  {fetchJobsError || "Could not load jobs."}
                </p>

                <button
                  onClick={() => dispatch(fetchJobs())}
                  className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white"
                >
                  Try Again
                </button>
              </div>
            )}

            {/* APPLY ERROR */}
            {applyError && (
              <div className="mb-4 flex items-center justify-between rounded-lg border border-danger/20 bg-danger/5 p-3 text-sm text-danger">
                <span>{applyError}</span>
                <button onClick={() => dispatch(resetApplyStatus())}>
                  <X size={16} />
                </button>
              </div>
            )}

            {/* JOB CARDS */}
            {fetchJobsStatus === "succeeded" && (
              <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                {filteredJobs.map(renderJobCard)}
              </div>
            )}

            {/* EMPTY STATE */}
            {fetchJobsStatus === "succeeded" && filteredJobs.length === 0 && (
              <div className="rounded-xl border border-border bg-surface px-4 py-16 text-center">
                <BriefcaseBusiness
                  size={40}
                  className="mx-auto mb-4 text-muted"
                />

                <h3 className="font-bold">No matching jobs found</h3>

                <p className="mt-2 text-sm text-muted">
                  Try adjusting your search or removing some filters.
                </p>

                <button
                  onClick={resetFilters}
                  className="mt-5 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white"
                >
                  Reset Filters
                </button>
              </div>
            )}
          </section>
        </div>
      </main>

      {/* JOB DETAILS MODAL */}
      {selectedJob && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4"
          onClick={() => setSelectedJob(null)}
        >
          <div
            className="my-auto w-full max-w-2xl rounded-2xl border border-border bg-surface p-5 shadow-2xl sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-primary/10 p-3 text-primary">
                  <BriefcaseBusiness size={25} />
                </div>

                <div>
                  <h2 className="text-lg font-bold">
                    {formatLabel(selectedJob.jobType)}
                  </h2>

                  <p className="mt-1 text-sm text-muted">
                    {selectedJob.employer?.username || "Employer"}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedJob(null)}
                className="rounded-lg p-2 text-muted hover:bg-surface-secondary"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <MetaChip>
                <MapPin size={13} />
                {getJobLocation(selectedJob.location)}
              </MetaChip>

              <MetaChip>
                <Clock size={13} />
                {formatLabel(selectedJob.shiftType)}
              </MetaChip>

              <MetaChip>{formatLabel(selectedJob.status)}</MetaChip>
            </div>

            <div className="mt-5 rounded-xl bg-success/10 p-4">
              <p className="text-xs font-semibold text-success">
                Monthly Salary
              </p>

              <p className="mt-1 text-2xl font-extrabold text-success">
                ₹{formatSalary(selectedJob.minSalary)} - ₹
                {formatSalary(selectedJob.maxSalary)}
              </p>
            </div>

            <div className="mt-6">
              <h3 className="font-bold">Job Description</h3>

              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-foreground-secondary">
                {selectedJob.description}
              </p>
            </div>

            <div className="mt-7 flex flex-wrap gap-3 border-t border-border pt-5">
              <button
                onClick={() => toggleSaved(selectedJob.id)}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-border px-4 py-3 text-sm font-semibold hover:bg-surface-secondary"
              >
                <Bookmark size={17} />
                {savedJobs.includes(selectedJob.id) ? "Saved" : "Save Job"}
              </button>

              <button
                onClick={() => handleApply(selectedJob.id)}
                disabled={
                  appliedJobIds.includes(selectedJob.id) ||
                  selectedJob.status !== "OPEN" ||
                  applyStatus === "loading"
                }
                className="flex-1 rounded-lg bg-primary px-4 py-3 text-sm font-bold text-white hover:bg-primary-hover disabled:opacity-50"
              >
                {appliedJobIds.includes(selectedJob.id)
                  ? "Already Applied"
                  : selectedJob.status !== "OPEN"
                    ? "Job Closed"
                    : applyStatus === "loading"
                      ? "Applying..."
                      : "Apply for this Job"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function MetaChip({ children }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-2 py-1 text-[11px] font-medium text-foreground-secondary">
      {children}
    </span>
  );
}

export default JobDiscovery;
