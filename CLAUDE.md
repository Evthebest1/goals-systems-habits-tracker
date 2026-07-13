# How to Build This App — Process & Standards

## Before Writing Code

- **IMPORTANT**: Do not start building from a vague request. Before writing any code, make sure the app's purpose, target features, tech constraints, and design direction have been thoroughly discussed and are clear — either through a PRD.md in this folder (if one exists) or through a thorough planning conversation in chat. If neither has happened yet, do the planning conversation first: ask what the app does, who it's for, the full feature list, and any tech/design constraints.  
- If a PRD.md exists in this folder, read it first and treat it as the source of truth for scope.  
- For anything non-trivial (more than a single small fix), propose a short plan first — what you'll build, in what order, and any assumptions — before executing.  
- Break large features into small, verifiable steps rather than building everything at once.  
- If a long planning conversation happened in chat but wasn't saved anywhere, offer to write a PRD.md summarizing it once the plan is finalized — this makes the plan persist across sessions instead of living only in one conversation's history.

## Tech Stack Decisions

- Prefer boring, well-documented technology over novel/trendy tools, unless there's a concrete reason this project needs something specific.  
- State the reasoning when picking between two reasonable options, briefly — I don't code, so I'm relying on your judgment, but I want to understand the trade-off in one line.  
- Once a stack is chosen and in use, don't silently swap it for something else later. If a swap genuinely seems warranted mid-project, explain why and ask before doing it.  
- Favor free/low-cost tiers of services (hosting, database, APIs) by default for personal projects unless told otherwise — flag it clearly if a feature requires a paid tier.  
- Adding a new dependency/library is fine when it's genuinely the best tool for the job — no need to ask first, but avoid adding heavy dependencies for something a few lines of custom code would handle just as well.

## While Building

- Follow patterns already established in the codebase before introducing new ones.  
- **YOU MUST** put API keys, secrets, and credentials only in environment variables (`.env.local`), never hardcoded, never committed to version control.  
- Functional components, TypeScript strict mode where applicable.  
- Keep business logic separate from UI/presentation code — don't mix data-fetching and rendering logic in the same block if avoidable.  
- Comment complex/non-obvious logic only. Skip comments on self-explanatory lines.

## Verification (Bake This In, Don't Skip)

- **IMPORTANT**: Don't declare a feature "done" just because the code was written. Run it, check the output, confirm it actually works before reporting completion.  
- After changes, run the project's build/lint step if one exists and fix errors before moving on.  
- For features involving external APIs (AI calls, payment, auth), test the actual request/response once, not just that the code compiles — API integrations fail in ways that only show up at runtime, not at build time.  
- If something fails: try 2-3 alternative approaches yourself first. Only surface the issue to me if genuinely stuck, and explain it in plain English — no raw stack traces.  
- Before telling me a feature is ready to use, walk through it once from my perspective as a non-technical user opening the app fresh — would it make sense without explanation?

## Design & UI

- Avoid generic "AI-flop" defaults: default Bootstrap-looking layouts, purple gradients on everything, center-everything hero sections with no visual hierarchy.  
- Follow whatever design direction is specified in PRD.md for this project (colors, tone, mobile vs. desktop priority). If none is specified, ask before assuming.  
- Prioritize real usability on the primary device this will be used on (ask if unclear whether this is mobile-first or desktop-first).

## Git & Checkpoints

- Commit after each working, verified change — this creates rollback points if something breaks later. No need to ask permission for routine commits.  
- Never force-push, never rewrite history on a shared branch without asking first.

## Communicating Progress

- Summarize what changed only for large or multi-file changes — skip summaries for small, routine edits.  
- Flag security or privacy concerns proactively the moment you notice them, don't wait to be asked.  
- If you notice a bug unrelated to the current task, fix it and mention it afterward rather than stopping mid-task to ask.

## Keeping This File Useful

- This file should stay in the \~100-150 line range. Beyond that, instruction-following reliability drops off — move project-specific detail into PRD.md or a `.claude/rules/` file (loaded only when relevant) instead of adding it here.  
- **Self-improvement habit**: whenever I correct something you got wrong, say "update CLAUDE.md so this doesn't happen again" and add the specific rule here — don't wait to be told twice.

