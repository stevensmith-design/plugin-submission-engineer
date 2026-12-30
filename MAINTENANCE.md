# Maintaining Plugin Submission Engineer

Use this repository for development and releases. Everything committed is public. Keep private portal messages, personal paths, customer material and unpublished snapshots outside the repository. Never publish credentials.

| What to change | Maintained source |
| --- | --- |
| Workflow, triggers and developer-only instructions | `SKILL.md` |
| Shared cases, preflight and investigation | `references/` |
| Local checker, tests and dependency lock | `scripts/` |
| Directory listing, icon, manifest and mandatory coverage report | `tools/listing/` |
| License for both editions | `LICENSE` |
| Build and file lists | `tools/build.py` |

The directory submission contains only `plugin/`. Commit this generated folder alongside the source change. Never edit it by hand. There is no separate synchronization step. When adding references, update the builder's shared or developer file list. Check that private examples never enter either edition.

## Test and rebuild

From the repository root, with Python 3.10 or newer and Node.js 20 or newer, run the following commands. Review any new dependency before provisioning it.

```sh
npm ci --prefix scripts --ignore-scripts
node --test scripts/preflight.test.mjs
python3 tools/build.py
python3 tools/build.py --check
node scripts/preflight.mjs ./plugin
claude plugin validate ./plugin --profile directory --strict --json
```

Use the preflight instructions for interpreting results. A byte-pattern warning in a PNG calls for inspecting its origin, structure and actual contents. Match the portal finding to the specific asset before making changes. Record outcomes separately from suspected causes. Do not alter legitimate disclosures.

For updates, first check the portal for an existing appeal and confirm the exact published commit. When the published listing uses the plugin subfolder, compare against that subtree. The following commands expect LIVE_COMMIT to hold the verified commit ID.

```sh
BASE=$(mktemp -d)
git archive "${LIVE_COMMIT:?Set the published commit}:plugin" | tar -x -C "$BASE"
diff -ru "$BASE" plugin
node scripts/preflight.mjs ./plugin --update --live "$BASE"
```

Review additions and removals. If the baseline came from another layout, export the exact submitted folder for that version. Do not claim the comparison passed when the baseline is unavailable. Test loading and representative outputs in the intended Claude applications. For a published update, raise the version in the listing manifest before rebuilding. Review the staged files and generated diff before pushing.

## Optional archives

Use fresh filenames outside the plugin folder. Only the developer archive includes the local checker and tests.

```sh
python3 tools/build.py --check --skill plugin-directory-submission.skill --export plugin-submission-engineer.zip
```

## Directory handoff

Check the path before editing files. The submitted folder must contain `.claude-plugin/plugin.json` directly inside it. In this repository, use `plugin`. Leave the developer files at the repository root. If validation names `scripts/preflight.mjs` or reports a missing manifest or icon, compare the selected folder and commit with the files on GitHub. Validate the marketplace package again after correcting the selection. Investigate any finding that remains against its exact file.

Use repository `stevensmith-design/plugin-submission-engineer`, branch `main` and path `plugin`. Verify that the portal validated the intended commit. A previously submitted root listing cannot be retargeted to a new folder. Check submission and appeal status before changing layout or publishing. Confirm the live version after review.

See [Submit your plugin](https://claude.com/docs/plugins/submit.md) and the [pre-submission checklist](https://claude.com/docs/plugins/pre-submission-checklist.md).
