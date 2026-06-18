# dev-harness

This repository contains a single Unity gameplay script, `../DelayAppear.cs`, with
**no Unity project** around it (no `Assets/`, `ProjectSettings/`, `.csproj`/`.sln`).
A full Unity build/run therefore requires the Unity Editor, which is not available
in headless CI / cloud environments.

This folder is a lightweight **development harness** (not part of the game) that
lets you compile and exercise the real `DelayAppear.cs` using only the .NET SDK.
It provides minimal stand-ins for the handful of Unity APIs the script uses
(`MonoBehaviour`, `GameObject.SetActive`, `Image`, and `Invoke`) plus a small
deterministic scheduler.

## Usage

From this folder:

```bash
dotnet build      # compiles the real DelayAppear.cs (build check)
dotnet run        # executes DelayAppear's logic and prints the reveal sequence
```

Expected output: all four pictures are hidden at `t=0`, then revealed one at a
time at `t=1s, 2s, 3s, 4s`.

> The stubs are intentionally minimal and only model the behavior `DelayAppear`
> relies on. They are not a Unity reimplementation.
