# Verification — v1.3

## Automated
- `npm test`: 144 tests passed, zero failures. Includes deterministic lesson traces, C interpreter behavior, practice solutions/edge cases and independent C11 reference checks.
- `python3 -m unittest discover -s native -p 'test_*.py'`: 3 local bridge request/limit tests passed.
- Native Docker/GDB integration has implementation and a manual CI smoke workflow, but no full Docker/GDB smoke result in this build environment. Verify it on a Docker-enabled computer before presenting native mode as validated.
 
## Browser checks
- In-order call stack: 30 returns to 20, then 20 returns to 50, resuming the saved source line.
- Node-count exercise: starter scored 1/4; corrected recursive implementation scored 4/4.
- Learning analytics: first score 25%, independent best 100%; unseen modules remain unassessed.
- Code Lab: invalid dereference of NULL stopped at the expected line and showed a Turkish explanation.
- Code Lab: classic inorder example generated an execution trace with active call, variables and illustrative pointer memory.
- Standalone HTML preview checked in the browser.

## Research and presentation
Screenshots show a development demonstration, not participant statistics. The demo video is silent with English explanatory captions. No actual students participated yet. Use the protocol and empty results CSV in this directory for consent-based usability research. No learning-effectiveness claims have been established.

No repository has been published. Choose a license before describing the project as open-source.
