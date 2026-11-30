import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axiosInstance from "../../servies/axiosInstance.js";

// Create job (employer)
export const createJob = createAsyncThunk(
  "jobs/createJob",
  async (jobData, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post("/employer", jobData);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to create job"
      );
    }
  }
);

// Fetch all jobs (employee)
export const fetchJobs = createAsyncThunk(
  "jobs/fetchJobs",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get("/employee");
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch jobs"
      );
    }
  }
);

// Apply for a job (employee)
export const applyToJob = createAsyncThunk(
  "jobs/applyToJob",
  async (jobId, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post(`/employee/jobs/${jobId}`);
      return { jobId, message: response.data };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to apply for this job"
      );
    }
  }
);

// Fetch current employee's applications
export const fetchMyApplications = createAsyncThunk(
  "jobs/fetchMyApplications",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get("/employee/application");
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch applications"
      );
    }
  }
);

const initialState = {
  // Existing employer state
  createdJob: null,
  status: "idle",
  error: null,

  // Employee jobs
  jobs: [],
  fetchJobsStatus: "idle",
  fetchJobsError: null,

  // Applications
  applications: [],
  appliedJobIds: [],
  applicationsStatus: "idle",

  applyStatus: "idle",
  applyError: null,
};

const jobsSlice = createSlice({
  name: "jobs",
  initialState,

  reducers: {
    resetCreateJobState: (state) => {
      state.createdJob = null;
      state.status = "idle";
      state.error = null;
    },

    resetApplyStatus: (state) => {
      state.applyStatus = "idle";
      state.applyError = null;
    },
  },

  extraReducers: (builder) => {
    builder

      // CREATE JOB
      .addCase(createJob.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(createJob.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.createdJob = action.payload;
      })
      .addCase(createJob.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })

      // FETCH JOBS
      .addCase(fetchJobs.pending, (state) => {
        state.fetchJobsStatus = "loading";
        state.fetchJobsError = null;
      })
      .addCase(fetchJobs.fulfilled, (state, action) => {
        state.fetchJobsStatus = "succeeded";
        state.jobs = action.payload;
      })
      .addCase(fetchJobs.rejected, (state, action) => {
        state.fetchJobsStatus = "failed";
        state.fetchJobsError = action.payload;
      })

      // APPLY TO JOB
      .addCase(applyToJob.pending, (state) => {
        state.applyStatus = "loading";
        state.applyError = null;
      })
      .addCase(applyToJob.fulfilled, (state, action) => {
        state.applyStatus = "succeeded";

        const jobId = action.payload.jobId;

        if (!state.appliedJobIds.includes(jobId)) {
          state.appliedJobIds.push(jobId);
        }
      })
      .addCase(applyToJob.rejected, (state, action) => {
        state.applyStatus = "failed";
        state.applyError = action.payload;
      })

      // FETCH MY APPLICATIONS
      .addCase(fetchMyApplications.pending, (state) => {
        state.applicationsStatus = "loading";
      })
      .addCase(fetchMyApplications.fulfilled, (state, action) => {
        state.applicationsStatus = "succeeded";
        state.applications = action.payload;

        state.appliedJobIds = action.payload
          .map((application) => application.jobPost?.id)
          .filter(Boolean);
      })
      .addCase(fetchMyApplications.rejected, (state) => {
        state.applicationsStatus = "failed";
      });
  },
});

export const {
  resetCreateJobState,
  resetApplyStatus,
} = jobsSlice.actions;

export default jobsSlice.reducer;