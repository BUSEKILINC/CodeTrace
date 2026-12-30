# Optional local Native C mode
GitHub Pages and single-file HTML use a bounded educational interpreter.
The optional mode runs actual GCC and GNU GDB on your own computer via a local Docker container.
Install Docker Engine/Desktop and Python 3, start Docker, then in the project folder:

```sh
docker build -t codetrace-native:1.3 native
python3 native/server.py
```

Open http://127.0.0.1:8765 and select C Code Lab → Native C. Choose GCC compile/run or GCC + GDB step trace. On MacBook M1 the base image supports the local architecture. Initial build requires internet access. The loopback bridge accepts only exact local origin and JSON with a custom header; source/input lengths and job count are bounded. The ephemeral non-root container has no mounts or network, dropped capabilities, read-only filesystem except bounded /tmp, time and resource limits. Docker is not a perfect sandbox; run trusted educational code only, and never expose the bridge publicly. Native stdout appears after execution. GDB trace is capped at 100 snapshots and a size limit. If host policies deny ptrace, the app reports an error; do not weaken Docker settings.

Actual native smoke test after building the image:

```sh
python3 native/smoke.py
```

A manually initiated GitHub Actions workflow runs the same smoke test. Docker and GDB were unavailable in this release environment, so full native smoke test is pending. Built-in reference programs were verified against the available real C compiler. Browser teaching traces use illustrative addresses.
