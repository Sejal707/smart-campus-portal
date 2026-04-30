import { useState } from "react";
import {
  BookOpenText,
  Camera,
  ClipboardList,
  FileChartColumn,
  LayoutDashboard,
  Megaphone,
  PenSquare,
  UserCircle2,
  Users
} from "lucide-react";
import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";

import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Sidebar from "./components/Sidebar";
import { useAuth } from "./context/AuthContext";
import AddMarks from "./pages/AddMarks";
import AdminDashboard from "./pages/AdminDashboard";
import AnnouncementsPage from "./pages/AnnouncementsPage";
import AttendancePage from "./pages/AttendancePage";
import AttendanceRecords from "./pages/AttendanceRecords";
import FaceAttendance from "./pages/FaceAttendance";
import Home from "./pages/Home";
import Login from "./pages/Login";
import ManageStudents from "./pages/ManageStudents";
import ManageSubjects from "./pages/ManageSubjects";
import MarksPage from "./pages/MarksPage";
import ProfilePage from "./pages/ProfilePage";
import Signup from "./pages/Signup";
import StudentDashboard from "./pages/StudentDashboard";


const studentNav = [
  { label: "Dashboard", to: "/student/dashboard", icon: LayoutDashboard },
  { label: "Face Attendance", to: "/student/face-attendance", icon: Camera },
  { label: "Attendance", to: "/student/attendance", icon: ClipboardList },
  { label: "Marks", to: "/student/marks", icon: FileChartColumn },
  { label: "Announcements", to: "/student/announcements", icon: Megaphone },
  { label: "Profile", to: "/student/profile", icon: UserCircle2 }
];

const adminNav = [
  { label: "Dashboard", to: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Students", to: "/admin/students", icon: Users },
  { label: "Subjects", to: "/admin/subjects", icon: BookOpenText },
  { label: "Add Marks", to: "/admin/marks", icon: PenSquare },
  { label: "Attendance", to: "/admin/attendance-records", icon: ClipboardList },
  { label: "Announcements", to: "/admin/announcements", icon: Megaphone }
];


function PortalLayout({ items, roleLabel }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const activeItem = items.find((item) => location.pathname.startsWith(item.to));
  const title = activeItem?.label || "Smart Campus Portal";

  return (
    <div className="min-h-screen bg-navy text-white">
      <Sidebar
        items={items}
        roleLabel={roleLabel}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />
      <div className={`transition-all duration-300 ${collapsed ? "lg:ml-24" : "lg:ml-72"}`}>
        <Navbar title={title} onOpenSidebar={() => setMobileOpen(true)} />
        <main className="mx-auto max-w-[1600px] px-4 pb-10 pt-24 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}


function DefaultRoute() {
  const { isAuthenticated, role } = useAuth();

  if (!isAuthenticated) {
    return <Home />;
  }

  return <Navigate to={role === "admin" ? "/admin/dashboard" : "/student/dashboard"} replace />;
}


export default function App() {
  return (
    <Routes>
      <Route path="/" element={<DefaultRoute />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      <Route element={<ProtectedRoute allowedRoles={["student"]} />}>
        <Route element={<PortalLayout items={studentNav} roleLabel="Student View" />}>
          <Route path="/student/dashboard" element={<StudentDashboard />} />
          <Route path="/student/face-attendance" element={<FaceAttendance />} />
          <Route path="/student/attendance" element={<AttendancePage />} />
          <Route path="/student/marks" element={<MarksPage />} />
          <Route path="/student/announcements" element={<AnnouncementsPage />} />
          <Route path="/student/profile" element={<ProfilePage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
        <Route element={<PortalLayout items={adminNav} roleLabel="Admin Panel" />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/students" element={<ManageStudents />} />
          <Route path="/admin/subjects" element={<ManageSubjects />} />
          <Route path="/admin/marks" element={<AddMarks />} />
          <Route path="/admin/attendance-records" element={<AttendanceRecords />} />
          <Route path="/admin/announcements" element={<AnnouncementsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
