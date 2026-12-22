import Groups from "../components/student/Groups";
import DashboardHeader from "../components/layout/DashboardHeader";
import AssignmentList from "../components/common/AssignmentList";
import ProgressBar from "../components/common/ProgressBar";
import StudentAssignmentCard from "../components/student/StudentAssignmentCard";
import { useApp } from "../context/useApp";
export default function StudentDashboard() {
  const { assignments, course } = useApp();
  return (
    <>
      <DashboardHeader title={course.name}>
        <div className="mt-2 w-full sm:w-64">
          <ProgressBar
            count={assignments.filter((a) => a.complete).length}
            total={assignments.length}
          />
        </div>
      </DashboardHeader>
      <div className="mb-4 text-sm wrap-anywhere">
        <Groups />
      </div>
      <AssignmentList Card={StudentAssignmentCard} />
    </>
  );
}
