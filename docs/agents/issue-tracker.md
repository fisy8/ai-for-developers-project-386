# Issue tracker: GitHub

Issues and specs live in `fisy8/ai-for-developers-project-386`. Use the `gh` CLI with `--repo fisy8/ai-for-developers-project-386` for issue commands so forks target the right tracker.

## Issue operations

- Publish a spec or ticket: `gh issue create --title "..." --body "..."`.
- Fetch a ticket: `gh issue view <number> --json number,title,body,labels,comments`.
- List tickets: `gh issue list --state open --json number,title,body,labels,comments`. Add `--label` or change `--state` as needed.
- Update triage labels: `gh issue edit <number> --add-label "..."` or `--remove-label "..."`.
- Comment or close: `gh issue comment <number> --body "..."`, then `gh issue close <number>` if resolved. Post the explanation separately so it is recorded even if the issue is already closed.

## Parent issues and blockers

- Link subtasks as GitHub sub-issues with `gh issue edit <parent> --add-sub-issue <child>` when supported. Otherwise, add `Part of #<parent>` to the child and link it from the parent.
- Use native GitHub dependencies with `gh issue edit <child> --add-blocked-by <blocker>` when supported. Otherwise, add `Blocked by: #<n>, #<n>` to the child body. A ticket is ready to start once all blockers are closed.

## Pull requests as a triage surface

**PRs as a request surface: no.**

## Wayfinding

If using `wayfinder`, keep the map in an issue labelled `wayfinder:map` and link tickets as sub-issues. Label each ticket `wayfinder:<type>` (`research`, `prototype`, `grilling`, or `task`). Take the first open, unassigned ticket with no open blockers in map order. Claim it with `gh issue edit <number> --add-assignee @me`. When resolved, comment with the answer, close the ticket, and add a summary and link to the map's Decisions-so-far.
