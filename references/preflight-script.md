# Developer edition · run the local checker

The implementation lives in `scripts/preflight.mjs`. It only inspects local files. The public directory edition uses the manual worksheet and has no executable helper.

Use Node 20 or newer. In a trusted copy of this skill's scripts folder, provision the pinned dependencies with `npm ci --ignore-scripts` if needed and authorised. Do not install anything inside the plugin being reviewed. If dependencies are unavailable, use the manual process and mark automated coverage unverified.

From that scripts folder, supply absolute paths to clean snapshots of the actual plugin folder.

- First submission — `node preflight.mjs /path/to/candidate`
- Update — `node preflight.mjs /path/to/candidate --update --live /path/to/published`
- Missing baseline — `node preflight.mjs /path/to/candidate --update`
- Add `--inventory` for address categories in unchanged and changed files, or `--json` for structured output.

Confirm the identity of the baseline against the portal. The checker verifies folder identity and manifest name but cannot establish publication. Keep the two snapshots separate. It reads regular files, skips links, reports unsafe entries and never follows a manifest path to read arbitrary files. Use a static working copy. Do not run the candidate's own tooling without reviewing it and confirming permission.

## What the results mean

| Exit | Meaning |
| --- | --- |
| 1 | Local blocker such as invalid JSON, missing license, missing or short README, unsafe entry or invalid listing link. Verify severity against current requirements. |
| 2 | Incomplete run, unreadable input or missing update baseline. |
| 3 | Local risk requiring a decision, such as command wording, code blocks or new address candidates. This is not a portal verdict. |
| 0 | No local blocker, incomplete check or flagged regression. Review the remaining advisories and manual items. |

When several levels occur, the first applicable row wins. A review item warrants inspection. A note provides context. Output uses relative filenames and line numbers, or zero for file-level and decoded manifest findings. Check individual findings even with exit 0.

## Coverage by owner

**Automated locally**

- File inventory and sizes, selected portability and component path checks, symlinks, common system debris and large-file pointers, readable text and estimated prose word count, manifest object, common name restrictions, metadata presence, HTTPS listing fields, license presence and image header checks.
- Markdown and text parsing for fenced and indented blocks, including list and quote nesting. Other text gets pattern checks. Some local link checks, common execution wording, policy examples, embedded images, personal paths, remote loads, dependency references and asset hints are heuristics.
- A case-insensitive check for the words `Claude plugin` together, including across a line break, reports `command-prefix` once per matching start line. The portal labelled two files “install” in the first submission. Both contained this phrase in ordinary prose and neither contained the category word. This is an inferred review flag, not proof of a command or of the portal's matching rule. Execution patterns, policy examples and unusual link syntax now also raise local risks. Broad contextual language remains advisory. Check the actual behaviour even if the wording is incidental.
- Update mode compares supplied contents across files and within files, including listing text and individual manifest fields. It reports new web destinations, changed literal forms or locations, relative targets, dotted paths and at-sign strings. Asset contents and simple three-part versions are compared. URL boundary detection is approximate. Repeated identical occurrences in a file are collapsed. Read the raw diff for removals, escaped or multiline content, alternate formats and intended changes.

**Claude Code, on trusted packages**

- Run `claude plugin validate ./candidate --profile directory --json` against the plugin folder. Add `--strict` separately to see warning failures. Review normal validation, directory-profile results and warnings independently. Check manifest schema, components, front matter, reserved names and fields using the current CLI. These checks cover only part of the portal.
- Only after reviewing the plugin and trusting its behaviour, `claude --plugin-dir ./candidate plugin details <name>` can help confirm registration. Loading an unknown plugin may activate its components. Use an isolated environment for behavioural tests.

**Manual and portal**

- Complete the preflight worksheet. This includes repository-wide archive and attributes checks, actual license terms, brand conflicts, intended asset use, external behaviour, coverage of nonstandard file types, disclosures, publication, eligibility and portal decisions. Verify URL availability separately. Do not assume a local match proves a policy violation.
- Compare actual results with and without the package and verify navigation to every referenced file. The checker cannot validate arbitrary prose references, judge a model response or guarantee acceptance.

## Official sources reviewed 30 December 2026

- [Publishing eligibility and organisation](https://claude.com/docs/directory/publish.md)
- [Pre-submission checklist](https://claude.com/docs/plugins/pre-submission-checklist.md)
- [Submission, appeals and updates](https://claude.com/docs/plugins/submit.md)
- [Manifest reference](https://code.claude.com/docs/en/plugins/manifest-reference)
- [Plugin CLI](https://code.claude.com/docs/en/plugins/cli-reference)
- [Marketplace reference](https://code.claude.com/docs/en/plugins/marketplace-reference.md)
- [Directory policy](https://support.claude.com/en/articles/13145358-anthropic-software-directory-policy)

## Reproduce checks

Run `node --test preflight.test.mjs` for synthetic examples. With a private historical snapshot folder, run `node replay.mjs /path/to/snapshots`. The replay file lists the expected folders and commits. These snapshots are excluded from the public bundle.
