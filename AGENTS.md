# android-fleet

Blood program that lends real Android phones: a server with a page, a service for machines with phones, and the command line for borrowers.

## Commands

- Setup: `just setup`
- The real server and page with a made-up fleet: `just run`; the CLI: `just cli phone list`, or `just cli-ai phone list` in agent mode
- Tests: `just test`, or `just test-affected`; the program alone: `just test-program`; the built program with pretend phones: `just test-e2e`
- The page alone: `just web check`, `just web fmt`, `just web storybook`; list the rest with `just --list web`
- Full read-only validation: `just check`
- Visual glossary of the page: `just glossary [CODE...]` retakes its pictures; `just web glossary-build` rebuilds its page after a text change; `just web glossary-check` is part of `just check`. `devhost start` serves it.
- README pictures: `just screenshots`. Retake them in the same change as a visible change to the page.

Development requires the Blood version in `package.blood`, Clang 16 or newer, Bun 1.5 or newer, and `just`.

## Layout

- `src/model/`: the rules, without any I/O. Every function takes the time as an argument. Lending, limits, lines and cleanup are decided here and nowhere else.
- `src/hub/`: the server. `api.blood` serves machines and the CLI with tokens; `page.blood` serves the owner's page behind a sign-in proxy. Both word states through `views.blood`, so the page and the CLI agree.
- `src/host/`: the service on a machine with phones. It polls the server, runs jobs through `adb` and cleans phones.
- `src/client/` and `src/cli/`: the command line.
- `web/`: the page, a React application built on `@alexgorbatchev/shadcn`. The program embeds its build as `src/hub/assets.blood`, which is not in Git: run `just web build` before using `blood` directly.

## Contracts

- **Phones that are not in the fleet**: The service may list them but never changes them. It offers only phones on a USB cable.
- **Live video**: `src/host/screen.blood` runs a pinned scrcpy server on the phone and posts its packets; `src/hub/live.blood` passes them to pages and gestures back. Its lock is separate from the fleet's, so video never delays a loan. To move to another scrcpy version, change its number, checksum and message formats together and try it on a real phone.
- **The owner's hands**: Gestures reach a phone only while the owner has taken it over. A taken loan counts as ended for its borrower.
- **Clean returns**: Remove only what a loan added. A phone whose cleanup failed is never lent.
- **Cloud agents**: Give a borrower marked `outside` only phones whose own check said `apart`. An unknown answer counts as "not apart".
- **Two ports**: The page port trusts `X-Forwarded-User` and must never serve a request without it, except `/health`. The API port must never serve the page or its API.
- **Server words**: The server words every state; the page only draws it. Add wording to `views.blood`, not to `web/`.
- **Versions**: `package.blood`, `src/version.blood` and the `@cli.Command` in `src/cli/options.blood` carry the same version. Machines and the server can run different versions, so only add fields to `src/model/wire.blood`, with defaults.
- **Visual glossary**: Codes such as `P03` refer to entries in `web/glossary/entries.ts`; `web/glossary/captures.ts` names their source. In the same commit as an interface change, run `just glossary CODE...` for the changed parts, look at the new pictures and correct the text. Give a new part an entry and a capture. For a removed part, delete its entry, capture and media, and add its code to `retired`. Never renumber or reuse a code. Pictures show only the made-up fleet in `web/scripts/createDemoState.ts`. The files listed in `web/glossary/tool.json` belong to the glossary tool; do not edit them here.
- **Page checks**: `@alexgorbatchev/typescript-ai-policy` and `ts-unused` gate `web/`. Fix the code instead of disabling a rule. Every component needs a story with a `play` test.
- **Lint**: `blood-lint.json` allows deliberate fallbacks (`silent_catch`, `empty_catch_swallow`, `silent_try_discard`), and real sleeps in tests of real processes. Say in a comment why a fallback is right unless it is plain from the line.
- **Owner's packages**: Pin `@alexgorbatchev/*`, `ts-unused` and `cli_command_kit` to full commit SHAs.
- **Skill and README**: Update `skills/android-fleet/SKILL.md` (with `last_modified`) and `README.md` in the same change as any command, option, default, environment variable, exit status or output change.
- **Emulators**: One exists only for the loan that asked for it. A request never gets an emulator unless it names one, and an emulator never counts as a phone that fits. Loans start read-only copies of the saved state, so nothing a borrower changes reaches the next one.
- **Tests**: Use `tests/fake-adb`, `tests/fake-emulator` and `tests/fake-screen.ts`. Never run a test against a phone, a real emulator, the user's `adb` server or their service manager.
- **Public repository**: Keep private host names, addresses, serial numbers and account details out of commits and tracked files.

## Releases

Raise the version in the three places above, commit, and push an annotated `v<version>` tag whose message holds the release notes, starting with `## Summary`. The release workflow checks, builds and publishes the archives and the container image.
