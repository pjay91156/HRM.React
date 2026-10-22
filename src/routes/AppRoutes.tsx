import { Routes, Route } from "react-router-dom";
import Login from "../pages/Login";
import Register from "../pages/Register";
import ForgotPassword from "../pages/ForgotPassword";
import ResetPassword from "../pages/ResetPassword";
import HRMDashboard from "../pages/Dashboard";
import Employee from "../pages/Employee";
import Departament from "../pages/Department"
import Layout from "../pages/Layout";
import Designation from "../pages/Designation";
import MyTeam from "../pages/MyTeam";
import LeaveTypes from "../pages/LeaveTypes";
import LeaveRequest from "../pages/LeaveRequest";
import MyLeaves from "../pages/MyLeaves";
import TeamLeaveRequests from "../pages/TeamLeaveRequest";
import TeamLeaveCalendar from "../pages/TeamLeaveCalendar";
import MyAttendance from "../pages/MyAttendance";
import TeamAttendance from "../pages/TeamAttendance";
import RegularizeAttendance from "../pages/RegularizeAttendance";
import TeamRegularizeAttendanceRequests from "../pages/TeamRegularizeRequest";
import MyRegularizationRequests from "../pages/MyRegularizationRequests";
import PerformanceCycle from "../pages/PerformaceCycle";
import PerformanceRating from "../pages/PerformanceRating";
import PerformanceTemplate from "../pages/PerformanceTemplate";
import PerformanceCategory from "../pages/PerformanceCategory";
import PerformanceSkill from "../pages/PerformanceSkill";
import Review from "../pages/Review";
import MyTeamReview from "../pages/MyTeamReview";
import Reports from "../pages/Reports";
import ActivityLogs from "../pages/ActivityLogs";
import Floor from "../pages/Floor";
import MeetingRoomAmenity from "../pages/MeetingRoomAmenity";
import MeetingRoom from "../pages/MeetingRoom";
import BookMeetingRoom from "../pages/BookMeetingRoom";
import MyBookings from "../pages/MyBookings";
import BookingCalendar from "../pages/BookingCalendar";
import BookingReport from "../pages/BookingReport";
import CompanyDocuments from "../pages/CompanyDocuments";
import CompanyInformationPage from "../pages/CompanyInformationPage";
import AIAssistantPage from "../pages/AIAssistantPage";
import Course from "../pages/Course";
import CourseDetails from "../pages/CourseDetails";
import ModuleQuiz from "../pages/ModuleQuiz";
import Learning from "../pages/Learning";
import LearningCourse from "../pages/LearningCourse";
import LearningModule from "../pages/LearningModule";
import Holidays from "../pages/Holidays";
import AddHoliday from "../pages/AddHoliday";
import HolidayDetails from "../pages/HolidayDetails";
import HolidayCalendar from "../pages/HolidayCalendar";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route element={<Layout />}>

        <Route path="/dashboard" element={<HRMDashboard />} />
        <Route path="/employees" element={<Employee />} />
        <Route path="/departments" element={<Departament />} />
        <Route path="/designations" element={<Designation />} />
        <Route path="/courses" element={<Course />} />
        <Route path="/courses/:courseId" element={<CourseDetails />} />
        <Route path="/courses/:courseId/modules/:moduleId/quiz" element={<ModuleQuiz />} />
        <Route path="/courses/:courseId/final-quiz" element={<ModuleQuiz />} />
        <Route path="/learning" element={<Learning />} />
        <Route path="/learning/:courseId" element={<LearningCourse />} />
        <Route path="/learning/:courseId/modules/:moduleId" element={<LearningModule />} />
        <Route path="/myteam" element={<MyTeam />} />
        <Route path="/leave-types" element={<LeaveTypes />} />
        <Route path="/leave-request" element={<LeaveRequest />} />
        <Route path="/my-leaves" element={<MyLeaves />} />
        <Route path="/team-leaves" element={<TeamLeaveRequests />} />
        <Route path="/team-leave-calendar" element={<TeamLeaveCalendar />} />
        <Route path="/my-attendance" element={<MyAttendance />} />
        <Route path="/team-attendance" element={<TeamAttendance />} />
        <Route path="/regularize-attendance" element={<RegularizeAttendance />} />
          <Route path="/my-regularization-requests" element={<MyRegularizationRequests />} />
          <Route path="/team-regularize-attendance-requests" element={<TeamRegularizeAttendanceRequests />} />
            <Route path="/performance-cycles" element={<PerformanceCycle />} />
            <Route path="/performance-ratings" element={<PerformanceRating />} />
            <Route path="/performance-templates" element={<PerformanceTemplate />} />
            <Route path="/performance-templates/:templateId/categories" element={<PerformanceCategory />} />
            <Route path="/performance-templates/:templateId/categories/:categoryId/skills" element={<PerformanceSkill />} />
            <Route path="/review" element={<Review />} />
            <Route path="/my-team-review" element={<MyTeamReview />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/activity-logs" element={<ActivityLogs />} />
            <Route path="/company-documents" element={<CompanyDocuments />} />
            <Route path="/meeting-room/floors" element={<Floor />} />
            <Route path="/meeting-room/amenities" element={<MeetingRoomAmenity />} />
            <Route path="/meeting-room/rooms" element={<MeetingRoom />} />
            <Route path="/meeting-room/book" element={<BookMeetingRoom />} />
            <Route path="/meeting-room/my-bookings" element={<MyBookings />} />
            <Route path="/meeting-room/calendar" element={<BookingCalendar />} />
            <Route path="/meeting-room/report" element={<BookingReport />} />
            <Route path="/company-information" element={<CompanyInformationPage />} />
            <Route path="/ai-assistant" element={<AIAssistantPage />} />
            <Route path="/holiday-management/holidays" element={<Holidays />} />
            <Route path="/holiday-management/holidays/add" element={<AddHoliday />} />
            <Route path="/holiday-management/holidays/:id" element={<HolidayDetails />} />
            <Route path="/holiday-management/holidays/:id/edit" element={<AddHoliday />} />
            <Route path="/holiday-management/calendar" element={<HolidayCalendar />} />
      </Route>
    </Routes>
  );
}