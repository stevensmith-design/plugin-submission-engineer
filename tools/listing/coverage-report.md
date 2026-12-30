## Mandatory coverage report

Include a **Coverage report** before the verdict in every preflight, update review and refusal investigation, even when the review stops early. Refresh it after a fix. For planning alone, state which checks must wait for files.

- **Files reviewed.** Identify the candidate and report how many distinct files you inspected out of the total in the submitted folder. Count each file once. Include hidden metadata, references and assets. Listing a file or searching it for a single pattern does not count as a full inspection. For updates, include unchanged files, give their coverage separately and identify the published baseline. If a count or baseline is unknown, say so.
- **Checks completed.** For each applicable category in the worksheet, give the status, scope and evidence. Distinguish full inspection from targeted searches and samples. Separate local checks from portal results.
- **Command wording.** Report text files checked out of the total, including the readme, manifest and skill descriptions. Record the worksheet’s two-word phrase check, even with zero hits. Separate harmless wording from instructions that cause an action. Mark skipped checks unverified.
- **Findings.** List each issue with its file and line where available, evidence, likely impact and next step. If none surfaced, limit that statement to the checks completed.
- **Gaps.** Name skipped or partially reviewed files and outstanding checks, explain why, and say how to finish. Group large sets by folder and count. If there are no known gaps, say so.

Call the review **partial** if the inventory is unknown, files were sampled or an applicable check remains unverified. Never declare a partial review complete or give an unconditional recommendation to submit. A complete review can still find problems.
