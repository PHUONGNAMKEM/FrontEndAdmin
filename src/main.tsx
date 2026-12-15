import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import {
  createBrowserRouter,
  RouterProvider,
} from "react-router-dom";
import RegisterPage from './pages/Unused/register.tsx';
import "./styles/global.scss";
import ErrorPage from './pages/error.tsx';
import SettingPage from './pages/Unused/setting.tsx';
import { AuthWrapper } from './components/context/auth.context.tsx';
import BodyPage from './components/layout/bodypage.tsx';
import GoalPage from './pages/Unused/goal.tsx';
import TaskPage from './pages/Unused/task.tsx';
import GoalDetail from './components/goal/goalDetail/goalDetail.tsx';
import Analytics from './pages/Unused/analytics.tsx';
import { ThemeProvider } from './components/context/ThemeContext.tsx';
import { AppProviders } from './components/context/AppProviders.tsx';
import './i18n';
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import LoginPage from './pages/LoginPage/login.tsx';
import ProfilePage from './pages/Unused/Profile.tsx';
import AppointmentPage from './pages/Unused/Appointment.tsx';
import DismissalPage from './pages/Unused/Dismissal.tsx';
import TransferPage from './pages/Unused/Transfer.tsx';
import ResignationPage from './pages/Unused/Resignation.tsx';
import RewardPage from './pages/Unused/Reward.tsx';
import DisciplinePage from './pages/Unused/Discipline.tsx';
import IncidentPage from './pages/Unused/Incident.tsx';
import PlanningPage from './pages/Unused/Planning.tsx';
import ReportPage from './pages/Unused/Report.tsx';
import EmployeePage from './pages/EmployeePage/EmployeePage.tsx';
import { GuidePage } from './pages/Guide/GuidePage.tsx';
import { CongratsPage } from './pages/Guide/CongratsPage.tsx';
import { ResetPasswordPage } from './pages/LoginPage/ResetPasswordPage.tsx';
import OverviewPage from './pages/Overview.tsx';
import { DepartmentPage } from './pages/Department/DepartmentPage.tsx';
import { PositionPage } from './pages/Position/PositionPage.tsx';
import { ContractPage } from './pages/Contract/ContractPage.tsx';
import { ContractExpiresPage } from './pages/Contract/ContractExpires/ContractExpiresPage.tsx';
import { SalaryPage } from './pages/Salary/SalaryPage.tsx';
import { SalaryConfigPage } from './pages/Salary/SalaryConfig/SalaryConfigPage.tsx';
import { SalaryTablePage } from './pages/Salary/SalaryTable/SalaryTablePage.tsx';
import { RequestPage } from './pages/Request/RequestPage.tsx';
import { RewardPenaltyPage } from './pages/RewardPenalty/RewardPenaltyPage.tsx';
import { RewardPenaltiesPage } from './pages/RewardPenalty/RewardPenaltiesPage.tsx';
import { OvertimePage } from './pages/Overtime/OvertimePage.tsx';
import { PayrollRunPage } from './pages/PayrollRun/PayrollRunPage.tsx';
import { PayrollRunSalaryPage } from './pages/PayrollRun/PayrollRunSalaryPage.tsx';
import { PayrollRunSalaryDetailPage } from './pages/PayrollRun/PayrollRunSalaryDetailPage.tsx';
import { CoursePage } from './pages/Course/CoursePage.tsx';
import { CourseQuestionForm } from './pages/Course/CourseQuestionForm.tsx';
import { CourseQuestionList } from './pages/Course/CourseQuestionList.tsx';
import { UserManagementPage } from './pages/UserPage/userManagement.tsx';
import { RolePage } from './pages/Role/RolePage.tsx';
import { NotificationHistoryPage } from './pages/Notification/NotificationHistoryPage.tsx';
import { NotificationPage } from './pages/Notification/NotificationPage.tsx';
import { TrainingRecordPage } from './pages/Training_Record/TrainingRecordPage.tsx';
import { TrainingRecordAllPage } from './pages/Training_Record/TrainingRecordAllPage.tsx';
import { ShiftTemplatePage } from './pages/ShiftTemplate/ShiftTemplatePage.tsx';
import { WorkSchedulePage } from './pages/WorkSchedule/WorkSchedulePage.tsx';

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    errorElement: <ErrorPage />,
    children: [
      {
        path: "/",
        element: <BodyPage />,
        children: [
          { path: "/overview", element: <OverviewPage /> },
          { path: "/employee", element: <EmployeePage /> },
          { path: "/department", element: <DepartmentPage /> },
          { path: "/position", element: <PositionPage /> },
          { path: "/profile", element: <ProfilePage /> },
          { path: "/contract", element: <ContractPage /> },
          { path: "/contract/expiring", element: <ContractExpiresPage /> },
          { path: "/salary", element: <SalaryPage /> },
          { path: "/salary/config", element: <SalaryConfigPage /> },
          { path: "/salary/table", element: <SalaryTablePage /> },
          { path: "/salary/accept", element: <PayrollRunPage /> },
          { path: "/salary/accept/payroll/run/:id", element: <PayrollRunSalaryPage /> },
          { path: "/salary/accept/payroll/run/:runId/salary/:salaryId", element: <PayrollRunSalaryDetailPage /> },
          { path: "/request", element: <RequestPage /> },
          { path: "/reward-penalty", element: <RewardPenaltyPage /> },
          { path: "/reward-penalty/rules", element: <RewardPenaltyPage /> },
          { path: "/reward-penalty/list", element: <RewardPenaltiesPage /> },
          { path: "/overtime", element: <OvertimePage /> },
          { path: "/course", element: <CoursePage /> },
          { path: "/course/training-record", element: <TrainingRecordAllPage /> },
          { path: "/course/training-record/:courseId", element: <TrainingRecordPage /> },
          { path: "/courses/:courseId/questions", element: <CourseQuestionList /> },
          { path: "/courses/:courseId/questions/create", element: <CourseQuestionForm /> },
          { path: "/shift-template", element: <ShiftTemplatePage /> },
          { path: "/work-schedule", element: <WorkSchedulePage /> },
          { path: "/appointment", element: <AppointmentPage /> },
          { path: "/dismissal", element: <DismissalPage /> },
          { path: "/transfer", element: <TransferPage /> },
          { path: "/resignation", element: <ResignationPage /> },
          { path: "/reward", element: <RewardPage /> },
          { path: "/discipline", element: <DisciplinePage /> },
          { path: "/incident", element: <IncidentPage /> },
          { path: "/planning", element: <PlanningPage /> },
          { path: "/report", element: <ReportPage /> },
          { path: "/user-management", element: <UserManagementPage /> },
          { path: "/role", element: <RolePage /> },
          { path: "/notification", element: <NotificationHistoryPage /> },
          { path: "/notification/history", element: <NotificationHistoryPage /> },
          { path: "/notification/list", element: <NotificationPage /> },
          {
            index: true,
            path: "/settings",
            element: <SettingPage />,
          },
          {
            path: "/goal",
            element: <GoalPage />,
          },
          {
            path: "/goal/:idGoal/tasks",
            element: <TaskPage />,
          },
          {
            path: "/tasks",
            element: <TaskPage />,
          },
          {
            path: "/tasks/:id",
            element: <GoalDetail />,
          },
          {
            path: "/analytics",
            element: <Analytics />,
          },
          {
            path: "/guide",
            element: <GuidePage />,
          },
          {
            path: "/congrats",
            element: <CongratsPage />,
          },
          {
            path: "/reset-password",
            element: <ResetPasswordPage />,
          }
        ]
      }
    ]
  },
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/register",
    element: <RegisterPage />,
  },
]);

const queryClient = new QueryClient();

ReactDOM.createRoot(document.getElementById('root')!).render(
  // <React.StrictMode>
  <QueryClientProvider client={queryClient}>
    <AuthWrapper>
      <ThemeProvider>
        <AppProviders>
          <RouterProvider router={router} />
        </AppProviders>
      </ThemeProvider>
    </AuthWrapper>
  </QueryClientProvider>
  // </React.StrictMode>,
)


