# Testing strategy

| Where | What |
| --- | --- |
| PC and GitHub | Type check, lint, unit tests, and database tests on real SQLite |
| Browser preview | Quick layout checks only |
| iPad | Touch, animation, background behavior, installs, and updates |

GitHub runs all checks on every push to `main`, and again before building an
IPA. Business rules such as timer, rewards, and migrations must have tests.

Never report something as tested on the iPad unless the owner confirmed it.
