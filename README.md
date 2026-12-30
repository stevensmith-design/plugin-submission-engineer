# Plugin Submission Engineer

Plan a Claude plugin directory submission, check a proposed update against the live version, or investigate a refusal. This independent project combines a manual guide with an optional local checker for developers.

## Choose an edition

- **[Marketplace edition](plugin/README.md)** — written guidance for Claude. Each review reports which files were inspected, which checks were completed and what remains unverified. The submitted folder is [plugin/](plugin/).
- **[Developer edition](SKILL.md)** — the same guidance with a Node.js checker, a Markdown parser and regression tests. See the [local checker instructions](references/preflight-script.md) for setup and limitations.

Try asking “What should I plan before writing a skill for the public directory?” or “Here are the published and proposed folders. Which changes could affect review?”

## What to expect

The guide distinguishes published requirements, observed cases and hypotheses. It helps identify evidence and suggests a next step. You control changes, appeals and publication. Local results cannot establish what the directory will decide.

The checker reads local files and reports findings. It makes no network requests. Setting up its dependencies may contact the package registry. The marketplace edition contains no executable checker. When using Claude, share only appropriate files and redact private data before reporting a problem.

## Directory submission

In the developer portal, use repository `stevensmith-design/plugin-submission-engineer`, branch `main` and plugin path `plugin`. The [manifest](plugin/.claude-plugin/plugin.json) and listing icon are inside that folder. The repository root contains the developer skill and local review tools.

## Development

Edit the sources and rebuild the committed marketplace folder. See [Maintaining the plugin](MAINTENANCE.md) for file locations, tests and the release process. Please keep sensitive information out of [issue reports](https://github.com/stevensmith-design/plugin-submission-engineer/issues).

MIT license · Steven Smith · Independent of Anthropic.
