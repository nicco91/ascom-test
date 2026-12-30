# Patient management requirements

## Acceptance criteria

- Load all patients from `/Patient/GetList`. Show family name, given name, sex, readable birth date and parameter count. Show zero for an empty parameter list.
- Display a red icon or label when at least one parameter has an active alarm. Include an accessible text equivalent. Show no alarm for an empty list or when all alarms are false.
- Support filtering and sorting. Distinguish an empty dataset from a filter with no matches. Clearing filters restores all records.
- Activating a row or card by pointer or keyboard opens a dialog with the same patient information and a read-only parameter table. Show parameter names, values and alarm status.
- Make family name, given name and sex editable immediately upon opening the dialog. Keep all other fields read-only. Save through `/Patient/Update` using the verified API contract. Preserve identity and all unedited data. Cancel sends no update.
- Prevent duplicate submissions. On success, show the saved data in the list. On failure, retain edits and provide actionable feedback.

## Cross-cutting criteria

Use English throughout the UI. Support responsive layouts, keyboard operation, visible focus, dialog focus management and accessible validation. Target WCAG 2.2 AA. Handle loading, empty, error and success states. Display birth dates without calendar-day shifts.

## API evidence and open questions

The [OpenAPI v1 document](https://mobile.digistat.it/CandidateApi/swagger/v1/swagger.json) specifies GET for GetList and POST with a Patient JSON body for Update. Both list a 200 response without a body schema. A read-only check confirmed a JSON array with camelCase keys, timestamps without an offset and numeric parameter values. The assignment describes values as strings. Use the numeric API format and render values as text.

The schema permits null names, sex, parameter lists and parameter names and declares no required properties. Support M and F in the form. The API does not declare an exhaustive enum. Preserve unknown or null values unless explicitly changed. The response body and business error semantics of Update remain unverified. Creation is outside scope.

## UI foundation

Share light theme tokens between the app and Storybook. The reusable shadcn button must support keyboard activation, visible focus, disabled behavior and an accessible name for icon-only actions.

Document each UI component in the separate showcase using the public UI package. Keep Storybook dependencies out of the UI package.

Organize the showcase navigation by Atomic Design level. Expose Button and Colors under Atoms.

## Shared display components

Use semantic headings, captions and keyboard-accessible horizontal scrolling for tables. Demonstrate empty content and narrow layouts in the showcase.

Status badges must communicate meaning through text even when color and decorative icons are unavailable.

Keep Skeleton decorative and respect reduced motion. Provide one accessible loading status per group of placeholders.

Separators are decorative by default. Allow semantic boundaries and both orientations.

Use the shared shadcn Neutral light theme in the app and showcase pending design review. Table dividers use the theme border color.

## Shared forms

Keep form controls independent of patient data and validation libraries. Support associated labels, keyboard selection, disabled and read-only input behavior, and accessible error descriptions.

## Shared feedback

Provide named loading states, readable inline alerts and announced notifications. Modal dialogs must contain focus, support Escape and return focus to the trigger. Require explicit confirmation for destructive actions.

Allow only GET /Patient/GetList and POST /Patient/Update upstream.

Reject malformed lists and missing or duplicate patient identities. Preserve nullable fields and treat absent or null parameter lists as empty for display.

Allow `GET /api/patients` and `PATCH /api/patients/[id]`. Require a matching Origin and a JSON object containing only changed fields for PATCH. Reject IDs in the body. Return 503 for missing credentials and 502 for invalid or failed upstream responses. Never cache patient data in HTTP caches.

Apply origin validation before routing all API paths, including nested paths. Accept same-origin patient reads on the configured HTTP or HTTPS origin. Reject invalid origin configuration, conflicting Host or Origin headers and foreign fetch metadata with 403 before contacting Digistat. Keep loopback HTTP as the local default.

## Patient list display

Use regular weight for family names. Display M as Male and F as Female. Right-align birth dates and parameter counts including their headings. Label the alarm column “Status”. Show an em dash for missing demographics and preserve unfamiliar sex codes. Count absent, null and empty parameter arrays as zero. Show one red warning icon with “Alarm” per affected patient and “None” otherwise. Allow retry after a failed read. Below 48rem show fully clickable, keyboard-accessible patient cards with names, sex, birth date, parameter count and any active alarm. Keep horizontal scrolling inside tables.

## Patient grid controls

Combine case-insensitive name search across both names in either order with All statuses, Alarm or No alarm. Show the visible count and total or announce “No matching patients”. Keep controls during data refresh. Reset filters restores all patients while retaining sorting.

Each data column heading cycles through ascending, descending and original order. Sort one column at a time and expose its direction to assistive technology. Compare calendar dates, numeric counts and boolean alarm states. Keep the table unpaginated.

Right-align the result summary below the results. On mobile, keep search and sorting visible outside the collapsible status and reset panel. Offer each sort field once. Start ascending and place a direction toggle immediately after the selector. Default order restores the original sequence and disables the toggle. With controls expanded, show Reset filters with a reset icon after the status selector. Enable it only for nonblank searches or an active status filter. Return focus to search after reset.

In table view, show an empty dataset or no matches in a single cell spanning all columns. Keep headers visible and hide the footer count in both cases. Keep filters available for no matches.

## Patient details

Open the selected record by activating a card, row or its named chevron button in a final unsortable Actions column with a visually hidden heading. Focus the family name on entry and restore focus to the opener on close. Preserve grid controls. Show editable names and sex, a read-only calendar date and a parameter count. Show read-only parameter names, right-aligned values and text alarm states. Handle missing parameters and zero values.

Place demographics beside readings when the dialog content is at least 56rem wide and above them otherwise. Keep the dialog stationary for long lists. Scroll readings independently with sticky headings and keep cancellation accessible. Confirm dismissal of a changed draft, with Keep editing initially focused. Discarding sends no request.

Show Male and Female as radio buttons. Preserve unknown codes until explicitly changed. Keep numeric values right-aligned with extra space before Status.

## Patient editing

Enable Save changes only for a valid modified draft. Changed names must contain at least one non-whitespace character. Changed sex must be M or F. Preserve untouched missing, null or unusual values. Display field errors inline. Lock submission and dismissal during a save. Allow a manual retry with the draft intact after failure.

On success close the dialog, announce success, update the cached record and refresh while preserving grid controls. If refresh fails keep the last data visible and allow retrying the read alone.

## Final UX review

Display one aggregate Alarm badge next to the dialog title only when at least one reading is in alarm. Include the alert in the accessible description. Support Enter and Space on patient buttons and return focus to the grid when the edited record leaves the current filter. Keep long names readable, the dialog footer reachable at increased zoom and loading feedback consistent with the grid. Distinguish missing server configuration from other load errors.

## Domain and API consistency

Apply only defined edits to the latest patient. Treat explicit `undefined` in a direct domain call like an omitted field. Reject edits with no defined values.

The browser must refuse redirects and accept only HTTP 200 for both patient requests. Validate unique patient IDs in lists and require a single matching patient for a successful update. Keep invalid responses out of the cache. Distinguish invalid requests, forbidden access, missing records, missing configuration, upstream failures, unexpected statuses, network failures and malformed responses without exposing response bodies. Preserve caller cancellation.

Send browser requests through a shared same-origin transport. The transport must propagate cancellation, skip caching and leave retry decisions to the query layer. Keep patient identity checks and payload schemas in the patient feature and core.

## Patient editing lifecycle

Keep the opening demographics and unsaved edits across list refreshes. Update read-only parameters and alarms from the latest list. When the selected patient disappears, keep the dialog open, explain why saving is blocked and prevent submission by button or keyboard. Restore availability if the patient returns unless a PATCH already returned 404 in this session. Never reopen a dismissed dialog on refresh.

Confirm dismissal of a changed draft even immediately after typing. Restoring the original values removes the need for confirmation. Explain rejected fields, forbidden requests, missing configuration and unavailable records. When the write outcome is uncertain, advise verification before manual retry.

## Patient grid architecture

Preserve filters, sorting and the open draft across desktop and mobile layout changes. After closing or discarding, focus the currently mounted button for the selected patient. If the patient has left the results, focus the desktop grid or mobile search field. When the mobile dataset is empty, focus its empty state. Keep Actions out of the mobile sort options.

## Architecture enforcement

Workspace lint must reject direct imports that cross project directories or bypass public package exports. Keep UI and core independent of other workspace packages. The Digistat adapter may depend on core and must enter the web application through the composition root. Keep React and Next.js out of both patient libraries.

Browser features and shared browser utilities must access patient data through local REST operations. Reject direct references to server configuration, composition, Route Handlers, request guards and Node APIs. Keep server configuration independent of presentation code. Verify allowed and forbidden imports using the active ESLint configuration, including relative paths and the web alias.
