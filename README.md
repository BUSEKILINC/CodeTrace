# CodeTrace — Interactive C Lab

**Understand C algorithms one execution step at a time.**

CodeTrace is a browser-based visual learning laboratory for students studying data structures and algorithms. Instead of simply revealing the correct output, it connects the current C code line to an animated data structure, function calls, simulated memory, state changes, and an explanation in Turkish.

> Interactive educational simulator and bounded C interpreter · 27 lessons · Static mode needs no account, API key, backend or npm dependencies.

## Version 1.3
27 lessons, 18 code challenges, local learning analytics, deterministic diagnostics and optional local GCC/GDB.
The workshop checks multiple inputs, explains failed cases and allows hints and trace handoff.
Analytics separates first, latest and independent results; these are practice indicators, not validated exam scores.
See [native setup](docs/NATIVE.md) and [usability research protocol](docs/USABILITY-TEST.md). External student research and full Docker/GDB smoke tests are pending.

![Traversal](docs/media/CodeTrace-Traversal.jpg)

[English-captioned demo video](docs/media/CodeTrace-Demo.mp4) · [Verification report](docs/VERIFICATION.md).

| Code workshop | Learning analytics |
| --- | --- |
| ![Exercise](docs/media/CodeTrace-Exercise.jpg) | ![Analytics](docs/media/CodeTrace-Analytics.jpg) |

| Code lab | Diagnostic feedback |
| --- | --- |
| ![Lab](docs/media/CodeTrace-Lab.jpg) | ![Diagnostic](docs/media/CodeTrace-Diagnostic.jpg) |

## Overview

- **Visual execution:** forward/backward navigation, animated trees and sorting bars, adjustable playback speed, source-line highlighting, and output.
- **Call Stack and Memory Inspector:** follow recursive calls, NULL checks, return points, and illustrative pointers.
- **Execution history:** filter and jump directly to calls, comparisons, swaps, returns, or other available events.
- **Custom inputs:** change array/tree values and search targets to generate new deterministic execution traces.
- **Code Lab:** edit and run supported C source with a tokenizer, parser and bounded interpreter. Examine actual interpreter-generated frames and predict the final output in exam mode.
- **C examples:** reorganize a supported traversal function, and export complete C11 examples for supported algorithms using the selected input.
- **Learning tools:** 27 mini quizzes, searchable lesson navigation, shareable lesson links, and local progress.
- **Responsive UI:** keyboard shortcuts and reduced-motion support.

## Curriculum

| Module | Contents |
| --- | --- |
| 01 — Binary Trees | Terminology, types, height and levels, array representation, linked representation |
| 02 — Tree Traversal | Inorder, preorder, postorder, T1/T2 practice, traversal C code |
| 03 — BST & Heaps | Construction, insertion, search, C code, min/max heaps |
| 04 — Elementary Sorting | Bubble, insertion and selection sort, including C code |
| 05 — Efficient Sorting | Recursion/iteration, merge, heap, radix, quick sort, complexity comparison |

## Run locally

You need Python 3 or any static web server. No package installation is required.

```bash
python3 -m http.server 8000
```

Open **http://localhost:8000**. Stop the server with Ctrl+C.

Alternatively, use a static server extension in VS Code. Do not open the repository's index.html directly via file:// because it imports JavaScript modules.

## Publish with GitHub Pages

1. Create a public repository called `codetrace` in your own GitHub account.
2. Push the contents of this repository to its `main` branch.
3. In repository Settings → Pages, select **Deploy from a branch** and select `main`, `/ (root)`.
4. Save and wait for the Pages deployment. The published address will be shown in the Pages settings.

[GitHub Pages documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Architecture

```text
index.html          Semantic application shell
style.css           Responsive design
engine.js           Curriculum, input validation, deterministic execution traces
app.js              UI, playback, visualizer, navigation, and local progress
c-export.js         Complete C11 examples for supported algorithm templates
c-interpreter.js    Lexer, parser, bounded interpreter and trace snapshots
lab.js              Editable C laboratory, trace player, exam mode
lab-worker.js       Background interpretation on HTTP(S)
interpreter.test.mjs C semantics, native C11 differential checks, error limits
tests.mjs          Algorithm invariants and compiled/exported C examples
examples/          Standalone traversal example in C
.github/workflows/ Automated checks on pushes and pull requests
```

The engine produces a sequence of execution frames. Each frame contains algorithm state, source-line index, event, explanation, active elements, output and (where relevant) simulated call-stack state. The visual layer renders those frames rather than guessing what the algorithm did.

## Use and limits

- Tree input is a level-order array with explicit `NULL` positions; empty parents cannot have children. Maximum 31 positions. Other array inputs accept up to 12 integers.
- BST duplicate values are ignored in this teaching implementation.
- Radix Sort accepts nonnegative integers; factorial accepts 0–10.
- The quick traversal editor recognizes its teaching template; the separate **C Code Lab** parses and interprets supported user-written C source. See the scope below.
- The address values are illustrative, not actual RAM addresses. The on-screen C fragments and operation counts are pedagogical traces, not observations from a native debugger.
- The generated C11 source is a complete example that can be compiled locally; GitHub Pages does not execute native C; the optional loopback bridge is separate. No AI API or personal data collection is involved. Progress and lab source are stored locally in the browser.
- T1 and T2 are original practice trees, not copies of instructor diagrams.

## C Code Lab scope

Supported: 32-bit signed integers, basic character values, one-dimensional arrays, structs without embedded arrays, basic pointer and address operations, function calls/recursion, arithmetic/logic, assignments, if/else, for/while/do, break/continue, return, integer scanf, selected printf formats, malloc of a single typed object, free, and simple numeric defines. It is designed for the included data structure and sorting examples, not arbitrary C programs.

A program is lexed, parsed into an AST, and interpreted from that data; no native code execution, JavaScript eval, filesystem or network access is granted to the source. A browser worker runs the interpreter when available; the single-file preview uses a bounded local fallback. The interpreter has source, input, recursion, memory, operation, output and trace limits. Simulated pointer addresses and sizes are illustrative. Unsupported features, undefined/implementation-defined C behavior, declarations, conversions and compiler diagnostics are not fully modeled. Run final code with a real compiler for authoritative C validation.

In exam mode, predict the final output before revealing it. Compare the trace with the prediction, or open a lesson's complete C example with **Lab’da aç**.

## Tests

With Node.js 20+:

```bash
npm test
```

When a C compiler (cc) is installed, the suite also compiles exported examples with C11 and compares the interpreter output against native outputs for its fixed reference programs. Without a C compiler, those tests are skipped. The GitHub Actions workflow runs both groups on Ubuntu.

Compile an exported example on a local computer:

```bash
cc -std=c11 -Wall -Wextra example.c -o example
./example
```

## Roadmap

- More standalone practice programs and learning explanations.
- Accessibility and mobile feedback.
- Further C coverage, real user studies, and a hardened multi-tenant native service.

See [CHANGELOG.md](CHANGELOG.md) for changes and [CONTRIBUTING.md](CONTRIBUTING.md) for technical feedback guidelines. The repository owner can select an appropriate license before granting reuse permissions.

---

[Turkish documentation / Türkçe kılavuz](README.tr.md)
