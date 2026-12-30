import { useId, useRef, useState } from "react";
import {
  Button,
  Input,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@ascom/ui";
import {
  Search,
  RotateCcw,
  ListFilter,
  SlidersHorizontal,
  X,
} from "lucide-react";

type PatientToolbarProps = {
  search: string;
  alarm: boolean | undefined;
  onSearch: (search: string) => void;
  onAlarm: (alarm: boolean | undefined) => void;
  onClear: () => void;
  mobileSort?: {
    value: string;
    options: { value: string; label: string }[];
    onChange: (value: string) => void;
  };
};

export function PatientToolbar({
  search,
  alarm,
  onSearch,
  onAlarm,
  onClear,
  mobileSort,
}: PatientToolbarProps) {
  const input = useRef<HTMLInputElement>(null);
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  const filtered = alarm !== undefined || !!search.trim();
  const activeSort = mobileSort?.options.find(
    (option) => option.value === mobileSort.value,
  );
  const controls = (
    <>
      <Select
        value={alarm === undefined ? "all" : alarm ? "alarm" : "none"}
        onValueChange={(value) =>
          onAlarm(value === "all" ? undefined : value === "alarm")
        }
      >
        <SelectTrigger
          aria-label="Filter by status"
          className="h-10 w-full bg-background data-[size=default]:h-10 md:ml-auto md:w-40"
        >
          <ListFilter className="hidden md:block" aria-hidden="true" />
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All statuses</SelectItem>
          <SelectItem value="alarm">Alarm</SelectItem>
          <SelectItem value="none">No alarm</SelectItem>
        </SelectContent>
      </Select>
      {mobileSort && (
        <Select value={mobileSort.value} onValueChange={mobileSort.onChange}>
          <SelectTrigger
            aria-label="Sort patients"
            className="w-full min-w-0 bg-background data-[size=default]:h-10"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="original">Original order</SelectItem>
            {mobileSort.options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
      <Button
        disabled={!filtered}
        className="col-span-2 justify-self-end"
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => {
          onClear();
          input.current?.focus();
        }}
      >
        <RotateCcw aria-hidden="true" />
        Reset filters
      </Button>
    </>
  );
  return (
    <div
      role="search"
      aria-label="Patient filters"
      className="mb-4 flex flex-wrap items-center gap-2.5 md:mb-0 md:flex-nowrap md:border-b md:p-5"
    >
      <div className="relative min-w-0 flex-1 md:max-w-[30rem]">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          ref={input}
          type="search"
          name="patient-search"
          autoComplete="off"
          aria-label="Search patients by name"
          placeholder="Search patients…"
          className="h-11 bg-background pl-9 md:h-10 md:bg-muted/40"
          value={search}
          onChange={(event) => onSearch(event.target.value)}
        />
      </div>
      {mobileSort ? (
        <>
          <Button
            type="button"
            size="icon"
            className="size-11"
            variant={
              expanded || activeSort || alarm !== undefined
                ? "default"
                : "outline"
            }
            aria-label="Filters and sorting"
            aria-controls={id}
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            <SlidersHorizontal aria-hidden="true" />
          </Button>
          <div
            id={id}
            hidden={!expanded}
            className="grid w-full grid-cols-2 gap-2"
          >
            {controls}
          </div>
          {!expanded && (alarm !== undefined || activeSort) && (
            <div className="flex w-full flex-wrap gap-2">
              {alarm !== undefined && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    onAlarm(undefined);
                    input.current?.focus();
                  }}
                >
                  {alarm ? "Alarm" : "No alarm"}
                  <X aria-hidden="true" />
                  <span className="sr-only">Remove filter</span>
                </Button>
              )}
              {activeSort && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    mobileSort.onChange("original");
                    input.current?.focus();
                  }}
                >
                  {activeSort.label}
                  <X aria-hidden="true" />
                  <span className="sr-only">Clear sort</span>
                </Button>
              )}
            </div>
          )}
        </>
      ) : (
        controls
      )}
    </div>
  );
}
