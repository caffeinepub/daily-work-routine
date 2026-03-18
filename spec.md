# StudySync — Categorized Routine Tracker

## Current State
App has a StudyDashboard with study targets, task management, session logging, streak tracking, and a today's routines section. Routines are a flat list with name and time-of-day.

## Requested Changes (Diff)

### Add
- A new dedicated **Routines** view/page accessible from sidebar
- **Categories** for routines: Tasks, Exercise, Prayer/Namaz, Regular Routines — each shown as a distinct card/section
- Ability to add new routine items inside each category
- **Time target** field per routine item (minutes + seconds)
- Timer or target display showing the time goal per routine
- Checkbox to mark each routine item complete for the day
- Progress indicator per category (e.g., 2/5 completed)

### Modify
- Sidebar navigation: add "Routines" nav item
- Backend: add `category` and `targetMinutes`/`targetSeconds` fields to Routine type
- createRoutine to accept category and time target

### Remove
- Nothing removed

## Implementation Plan
1. Update backend Routine type to include `category: Text` and `targetSeconds: Nat`
2. Update createRoutine to accept category and targetSeconds
3. Add RoutinesView frontend component with 4 category cards
4. Each category card: list routines, add button, completion checkboxes, time targets
5. Wire to backend createRoutine / getRoutines / markRoutineComplete / deleteRoutine
6. Add Routines to sidebar nav
