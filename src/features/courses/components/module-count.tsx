import { Badge } from "@/components/ui/badge";
import { useModulesCountByCourse } from "@/features/courses/api/use-modules";

export const ModuleCount = ({ courseId }: { courseId: string }) => {
  const { data } = useModulesCountByCourse(courseId);
  const count = typeof data?.moduleCount === "number" ? data?.moduleCount : 0;
  return (
    <Badge variant="secondary">
      {count} {count === 1 ? "Module" : "Modules"}
    </Badge>
  );
};
