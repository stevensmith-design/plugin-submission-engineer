# Investigate a submission result

Start read-only. A harmless use of a word can be flagged. Independently check whether the behaviour itself is acceptable. A local pass does not settle either question.

## Preserve the decision first

Record the exact message privately, the specific category on each named file, status, version, repository path, tracked ref, submitted commit, publication state, requested changes, available actions, appeal status and deadline. Separate the specific finding from explanatory examples. Remove private details from anything shared. File count and size can help identify a snapshot but cannot prove identity.

**Official, Submit your plugin, checked 30 December 2026.** Determine the route before editing.

| Portal outcome | Next action |
| --- | --- |
| Validation blocker | Resolve the finding and validate the corrected commit. |
| Warning or note | Record its effect. Verify whether the portal permits proceeding. |
| Fetch error or scan without a result | Check access, tracked ref and the portal's retry guidance. Avoid speculative content edits. |
| Held for a reviewer | Check status and requests. Keep the submission stable while waiting unless action is requested. |
| Refused version | A replacement commit supersedes that version and its appeal. Choose appeal or correction first. After a correction reaches the tracked branch, the publisher can choose Check for new commits. |
| Rejected submission | Editing or resubmitting removes the appeal option. Read Requested changes first. Scanning stops until the publisher chooses Resubmit for review on the Review tab. |
| Security scan failure | For a never-published plugin this rejects the submission. For a published plugin the previous release stays live and later versions may wait for clearance. Check the actual status. |
| Passed but unpublished | Check the publication setting, required publisher action and reviewer status. |

A decision can be appealed once by an eligible member. If an appeal is pending or the publisher is undecided, preserve the submitted files and provide a proposed remedy without applying it. Check the case page for replies. If no appeal option appears, consult the official support route. Never promise a response time.

## Investigate the evidence

1. Reproduce the submitted artifact. Check that the portal scanned the intended commit and folder. Look at the generated edition after substitutions. If it cannot be recovered, label the reconstruction and limit confidence.
2. For updates, obtain the exact published version and use the update checklist in preflight-spec. For a first submission, use current requirements and any earlier attempts. A previous refusal is useful for comparison but is never a published baseline.
3. With named files, compare them to each other and to unnamed files, including files unchanged since publication. If the category word is absent, look for shared phrases that could start a command. Include front matter and readme prose. Record which files match, any counterexamples and the exact lines. The portal list may be incomplete. With no named files, inspect the entire artifact for the reported category, starting with the most direct evidence.
4. Rank each explanation using evidence for and against it. Distinguish actual behaviour, content examples, accidental syntax and possible service failures. A generic list of risks does not identify the cause. State what observation would disprove the leading explanation.
5. Before changing anything, give the publisher the evidence, appeal consequence and smallest viable correction. If the correction route is authorised, address one supported cause across all its occurrences. Make the change at the maintained source or generator. Keep unrelated edits out. If multiple changes must ship together, record that their effects cannot be isolated.
6. Verify the original task still works. Compare example values, formulas, declarations, instructions, links, permission boundaries and disclosures. Repeat the relevant checks on regenerated files. Use failing and passing examples for confirmed regressions.
7. After the publisher retries, compare the exact messages. A narrower finding changes the next investigation. It does not prove every earlier explanation. If the same result persists, revisit the artifact and assumptions and consider independent review.

## Corrections and appeals

**Observed examples.** Plain prose can preserve formulas, lightly indented text can preserve structured examples, tables can preserve style declarations, and quotations can preserve report layouts. Verify every value and check the converted Markdown. A request for a formatted answer is separate from a code block stored in an instruction file.

**Advice.** Seek human review if the behaviour is necessary and permitted, the proposed change would damage transparency or usefulness, or evidence supports a mistaken decision. Never relabel prohibited behaviour as an example. Draft a concise appeal naming the decision, intended task, relevant evidence, tests, why the finding appears mistaken and requested resolution.

**Return** the status, evidence, ranked explanations with confidence, recommended action, appeal implications, exact changes made or proposed, checks completed and remaining uncertainty.
