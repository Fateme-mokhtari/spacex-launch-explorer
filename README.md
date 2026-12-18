# SpaceX Launch Explorer

A React and TypeScript app to browse SpaceX launches, search them by mission name, filter them by year and save favourites. Launch data comes from [Launch Library 2](https://thespacedevs.com/llapi) by The Space Devs.

## Run it locally

You need Node 26 and pnpm (`npm install -g pnpm`).

```bash
pnpm install
pnpm dev
```

Then open the address it prints, usually <http://localhost:5173>.

To run the tests:

```bash
pnpm test
```

The public API allows 15 requests per hour. If you reach that limit, copy `.env.example` to `.env.local` and uncomment the line in it to use the API's dev server, which has no strict limit but only recent launches.

## Architecture

```
src/
  api/              API requests and response types
  features/
    launches/       the launch list: page, cards, filters, data hooks, mapLaunch
    favourites/     favourites store, heart button, filtering saved launches
  components/       shared UI: header, pagination, state messages, image fallback
  hooks/            shared hooks
```

- **Mapping layer:** API responses are mapped to the app's own `Launch` model in one place (`mapLaunch`), before they're cached. The UI depends on that model rather than on the raw API response, so an API change only touches the mapper.
- **Server data:** TanStack Query loads and caches the launches. Search, the year filter and pagination run on the server, so results cover every launch.
- **Favourites:** a Zustand store saved to localStorage. The Favourites tab filters the saved launches in the browser, without API calls.
- **URL state:** the tab, search, year and page are kept in the URL, so a refresh or a shared link opens the same view.

## Tech stack

| Area           | Choice                              | Why                                                                  |
| -------------- | ----------------------------------- | -------------------------------------------------------------------- |
| Build          | Vite, React 19, TypeScript          | Fast, simple setup; strict type checking                             |
| Server data    | TanStack Query                      | Caching, loading and error states; fewer calls to a rate-limited API |
| Favourites     | Zustand with `persist`              | A small store that saves favourites to localStorage                  |
| Styling        | Tailwind CSS                        | The design's colours as theme values                                 |
| Icons, fonts   | lucide-react, Fontsource            | Only the icons used are bundled; fonts are served with the app       |
| Crash handling | react-error-boundary                | A message with a Reload button instead of a blank page               |
| Tests          | Vitest, Testing Library, user-event | Works with Vite out of the box                                       |
| Code quality   | oxlint, Prettier, GitHub Actions    | Lint, type check, tests and build run on every pull request          |

## AI-assisted development

AI tools were used throughout the development process as part of an AI-assisted workflow, as permitted by the assignment. My approach was to use AI as a pair programmer, brainstorming partner, and assistant for repetitive or boilerplate tasks, while keeping the technical decisions, implementation direction, and final responsibility under my control.

### Tools and models

- **Claude (claude.ai):** Used for brainstorming, project planning, and creating the initial UI design mockup using Claude Design.
- **Claude Code (Claude Opus 5.5 model):** Used as a coding assistant throughout implementation, including code generation, reviewing ideas, and helping with specific development tasks.

### How I used AI

I followed an iterative development workflow:

- **Brainstorming and planning:** Discussed the project requirements with AI, explored possible approaches, and developed an implementation plan, including the technology stack, architecture, project structure, and application layers.
- **Breaking down tasks:** Divided the project into small, manageable tasks so that each part could be implemented and validated independently.
- **Implementation:** Worked through the tasks one by one, sometimes implementing them myself and sometimes asking AI to implement a specific, well-defined task based on my instructions.
- **Review and validation:** Reviewed the generated code, checked whether it met the requirements, tested the implementation, and made corrections where necessary before moving to the next task.

This feedback loop continued throughout development until the project was completed.

### What was generated and where

AI contributed to several parts of the project:

- **UI design:** Generated the initial UI design concept and mockup using Claude Design. I then reviewed, refined, and edited the design to reach the final version.
- **Project boilerplate:** Generated parts of the initial code structure and repetitive setup code based on the architecture and implementation plan I had defined during the planning and refinement stages.
- **Implementation:** Assisted with implementing specific features and components based on individual tasks and instructions.
- **Tests:** Helped implement selected tests based on my testing strategy, including which parts were important to test and how their expected behaviour should be verified.
- **Problem-solving:** Used AI to brainstorm solutions, discuss implementation approaches, and explore technical trade-offs during development.

AI was used as an assistant throughout the process, rather than being asked to generate the entire application in one step.

### Ownership and responsibility

AI assistance does not transfer responsibility for the code to the AI.

I am responsible for the final scope, implementation, code quality, and submitted work. I reviewed and validated the generated contributions and made the final technical decisions.
