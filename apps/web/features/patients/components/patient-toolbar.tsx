import { useRef } from "react";
import {
  Button,
  Input,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@ascom/ui";
import { Search, RotateCcw } from "lucide-react";

type PatientToolbarProps = {
  search: string;
  alarm: boolean | undefined;
  onSearch: (search: string) => void;
  onAlarm: (alarm: boolean | undefined) => void;
  onClear: () => void;
};

export function PatientToolbar({
  search,
  alarm,
  onSearch,
  onAlarm,
  onClear,
}: PatientToolbarProps) {
  const searchInput = useRef<HTMLInputElement>(null);
  return (
    <div
      role="search"
      aria-label="Patient filters"
      className="flex flex-wrap items-center justify-end gap-3"
    >
      <div className="relative w-full min-w-0 sm:flex-1">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          ref={searchInput}
          type="search"
          name="patient-search"
          autoComplete="off"
          aria-label="Search patients by name"
          placeholder="Search by name…"
          className="pl-9"
          value={search}
          onChange={(event) => onSearch(event.target.value)}
        />
      </div>
      <Select
        value={alarm === undefined ? "all" : alarm ? "alarm" : "none"}
        onValueChange={(value) =>
          onAlarm(value === "all" ? undefined : value === "alarm")
        }
      >
        <SelectTrigger aria-label="Filter by status" className="w-36">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All statuses</SelectItem>
          <SelectItem value="alarm">Alarm</SelectItem>
          <SelectItem value="none">No alarm</SelectItem>
        </SelectContent>
      </Select>
      <Button
        disabled={!search.trim() && alarm === undefined}
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => {
          onClear();
          searchInput.current?.focus();
        }}
      >
        <RotateCcw aria-hidden="true" />
        Reset filters
      </Button>
    </div>
  );
}
