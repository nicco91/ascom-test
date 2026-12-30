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
  ArrowUp,
  ArrowDown,
  ArrowUpDown,
  Search,
  RotateCcw,
  ListFilter,
  SlidersHorizontal,
  X,
} from "lucide-react";

type PatientToolbarProps = {
  searchRef?: React.RefObject<HTMLInputElement | null>;
  search: string;
  alarm: boolean | undefined;
  onSearch: (search: string) => void;
  onAlarm: (alarm: boolean | undefined) => void;
  onClear: () => void;
  mobileSort?: {
    value: string;
    options: { value: string; label: string }[];
    descending: boolean;
    onChange: (value: string, descending: boolean) => void;
  };
};

export function PatientToolbar({
  search,
  alarm,
  onSearch,
  onAlarm,
  onClear,
  mobileSort,
  searchRef,
}: PatientToolbarProps) {
  const localInput = useRef<HTMLInputElement>(null);
  const input = searchRef ?? localInput;
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  const filtered = alarm !== undefined || !!search.trim();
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
      <Button
        disabled={!filtered}
        className="justify-self-end"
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
    <>
      {" "}
      <div
        role="search"
        aria-label="Patient filters"
        className="flex flex-wrap items-center gap-2.5 md:flex-nowrap md:border-b md:p-5"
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
              variant={expanded || alarm !== undefined ? "default" : "outline"}
              aria-label="Filters"
              aria-controls={id}
              aria-expanded={expanded}
              onClick={() => setExpanded(!expanded)}
            >
              <SlidersHorizontal aria-hidden="true" />
            </Button>
            <div
              id={id}
              hidden={!expanded}
              className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-xl border bg-card p-2"
            >
              {controls}
            </div>
            {!expanded && alarm !== undefined && (
              <div className="flex w-full flex-wrap gap-2">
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
              </div>
            )}
          </>
        ) : (
          controls
        )}
      </div>
      {mobileSort && (
        <div
          role="group"
          aria-label="Patient sorting"
          className="flex items-center gap-1 py-1 text-sm"
        >
          <span className="flex shrink-0 items-center gap-2 text-muted-foreground">
            <ArrowUpDown aria-hidden="true" className="size-4" />
            Sort by
          </span>
          <Select
            value={mobileSort.value}
            onValueChange={(value) => mobileSort.onChange(value, false)}
          >
            <SelectTrigger
              aria-label="Sort patients"
              className="min-w-0 gap-1 border-0 px-1 font-medium shadow-none data-[size=default]:h-11"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="original">Default order</SelectItem>
              {mobileSort.options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-11"
            disabled={mobileSort.value === "original"}
            aria-label={
              mobileSort.descending ? "Sort ascending" : "Sort descending"
            }
            onClick={() =>
              mobileSort.onChange(mobileSort.value, !mobileSort.descending)
            }
          >
            {mobileSort.descending ? (
              <ArrowDown aria-hidden="true" />
            ) : (
              <ArrowUp aria-hidden="true" />
            )}
          </Button>
        </div>
      )}
    </>
  );
}
