import { Routes, Route, Navigate } from "react-router-dom";

import { SignUp, Login } from "./pages";

import ManageJobs from "./components/employer/ManageJobs";
import Applicants from "./components/employer/Applications";
import JobDiscovery from "./components/employee/JobDiscovery";
import MyApplications from "./components/employee/MyApplication";
import EmployeeAccount from "./components/employee/EmployeeProfile";
import PostJob from "./components/employer/JobPost";

import MainLayout from "./components/common/MainLayout";
import JobApplicants from "./components/employer/JobApplicants";
import EditJob from "./components/employer/EditJob";
import NotFound from "./components/common/NotFound";
import AppRouter from "./app/router";

function App() {
  return (
   <AppRouter/>
  );
}

export default App;