# Patient management requirements

## Acceptance criteria

- Load all patients from `/Patient/GetList`. Show family name, given name, sex, readable birth date and parameter count. Show zero for an empty parameter list.
- Display a red icon or label when at least one parameter has an active alarm. Include an accessible text equivalent. Show no alarm for an empty list or when all alarms are false.
- Support filtering and sorting. Distinguish an empty dataset from a filter with no matches. Clearing filters restores all records.
- Activating a row by pointer or keyboard opens a dialog with the same patient information and a read-only parameter table. Show parameter names, values and alarm status.
- Allow edits only to family name, given name and sex. Save through `/Patient/Update` using the verified API contract. Preserve identity and all unedited data. Cancel sends no update.
- Prevent duplicate submissions. On success, show the saved data in the list. On failure, retain edits and provide actionable feedback.

## Cross-cutting criteria

Use English throughout the UI. Support responsive layouts, keyboard operation, visible focus, dialog focus management and accessible validation. Target WCAG 2.2 AA. Handle loading, empty, error and success states. Display birth dates without calendar-day shifts.

## Details to verify before implementation

Check the API schema for HTTP methods, update payload, allowed sex values, nullability and date representation. Agree on filter fields and sorting behavior in the feature breakdown.
