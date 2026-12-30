import { Badge } from "@ascom/ui";
import { TriangleAlert } from "lucide-react";

export function AlarmIndicator({ active }: { active: boolean }) {
  return active ? (
    <Badge variant="destructive">
      <TriangleAlert aria-hidden="true" />
      Active alarm
    </Badge>
  ) : (
    <span className="text-muted-foreground">None</span>
  );
}
