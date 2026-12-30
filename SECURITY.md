# Security and execution boundary

CodeTrace is a static educational application. User-pasted C is parsed into an
AST and interpreted as data; it is not compiled to native code, evaluated as
JavaScript or sent to a server. The supported standard library operations are
implemented as bounded teaching operations. Source has no filesystem, network,
process or browser API capabilities.

The interpreter uses bounded source length, input, operations, recursion, array
length, cell count, snapshots, serialized trace budget and output. On hosted
pages it executes in a worker with a cancellation control; the offline
single-file preview uses a bounded synchronous fallback. These are educational
resource limits, not a general-purpose untrusted-code sandbox.

Do not use CodeTrace to prove ISO C correctness or security of real programs.
Silently unsupported C semantics may differ from a compiler. Validate examples
with a real C11 compiler. Report reproducible bugs using a small source snippet
and the expected and observed output; do not include private source or secrets.

## Native mode
Optional loopback-only Docker bridge; no host mounts or network, bounded resources, non-root, dropped capabilities. Not a general secure multi-tenant sandbox. Run trusted code only. Never expose publicly. Full GDB test pending.
