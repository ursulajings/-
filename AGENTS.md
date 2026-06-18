# AGENTS.md

## Cursor Cloud specific instructions

### What this repo is
This repository is a single Unity gameplay script (`DelayAppear.cs`) with **no
Unity project scaffolding** (no `Assets/`, `ProjectSettings/`, `Packages/`,
`.csproj`, or `.sln`). `DelayAppear` hides four UI `Image`s on `Start()` and
reveals them one at a time at 1s/2s/3s/4s via `Invoke`.

### Toolchain
- The only toolchain installed/needed is the **.NET SDK** (8.x), which provides
  the Roslyn C# compiler (`dotnet build`), formatter/linter (`dotnet format`),
  and runner (`dotnet run`). It is pre-installed in the cloud VM snapshot; the
  startup update script does not reinstall it.
- A **full Unity build/run is not possible in the cloud VM** — it requires the
  Unity Editor (large, GUI/license-gated). Do not attempt to install Unity.

### Lint / build / run
Use the lightweight harness in `dev-harness/` (described in
`dev-harness/README.md`). It compiles and executes the **real** `DelayAppear.cs`
against minimal Unity stubs, so it is the way to verify the script in this env:

```bash
cd dev-harness
dotnet build                                 # build check
dotnet run                                   # runs DelayAppear's reveal logic
dotnet format --verify-no-changes            # lint/format check
```

Expected `dotnet run` output: all four pictures hidden at `t=0`, then revealed
at `t=1s, 2s, 3s, 4s`.

### Notes / gotchas
- `dev-harness/` is **not** part of the game; it is a dev-only verification tool.
  The Unity stubs there model only the behavior `DelayAppear` relies on.
- `dev-harness/sim.csproj` includes `../DelayAppear.cs` via a relative path, so
  run dotnet commands from inside `dev-harness/`.
- There are no automated unit tests in this repo.
