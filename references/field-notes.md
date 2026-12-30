# Field notes from December 2026

These observations describe particular submissions. The current directory rules and each portal decision take precedence. Keep private case details outside distributed files.

## Image Prompt Engineer

**Observed.** Version 1.1.7 passed strict local validation but the portal named three files under the code block category. A Markdown parser counted eight blocks in the main skill, eleven in the worked examples and one in the GPT Image reference. No other Markdown files contained blocks. The last reference had been unchanged since the approved 1.0.2 release.

**Observed.** The build rendered the examples and formulas as ordinary text in the public edition. The output instructions still asked for a copyable formatted answer. The check went from twenty blocks to zero while retaining thirteen structured examples and five formulas. Version 1.1.8 was approved.

**Inferred.** The structure of examples was the strongest explanation. Scan unchanged files as well as edited ones. This case does not establish a permanent ban on every type of code block or on formatted answers.

**Counterexample.** The approved version retained the original logo, incidental command-like bytes and ordinary image-related language. These matches alone cannot show that an asset is unsafe.

## Agentic Design Standards

**Observed.** The first reviewed update, 2.1.6, named five design refinement files in the download, web address or link category. All five were unchanged from the published 2.1.5. None contained Markdown code blocks. Elsewhere there were 28 blocks across 15 files. Changes for 2.1.7 included removing blocks, preserving 80 style declarations, changing references and reformatting two project addresses.

**Observed.** The next refusal said the update named an address the live version lacked. The two project destinations were unchanged, but the surrounding punctuation and link formatting had changed. There were also 212 relative Markdown link occurrences and a new dotted path.

**Observed.** The merged 2.1.8 restored the published readme, removed the relative link targets and changed the dotted path. Local references became plain paths with a shared extension convention and existence checks. The publisher confirmed approval.

**Inferred.** A change in address representation may matter. Compare both destinations and literal forms. Check filenames and technical expressions as possible address matches.

**Unresolved.** These changes shipped together. No single edit is proven necessary or sufficient. This case cannot establish whether relative links alone are accepted or rejected.

## Plugin Submission Engineer

**Observed.** The directory flagged setup wording in a first submission. The portal named the readme and the main skill without identifying a line. The local checker had missed both. In the candidate we examined, line 3 of each used the same two words in ordinary prose. They also begin a command. The other text files lacked that phrase.

**Inferred.** The command prefix is a plausible match. **Unresolved.** The portal did not identify the exact trigger. Check the phrase as described in the worksheet and record the outcome of any retry. Keep this separate from evidence of actual execution.

## Earlier submissions

- **Observed.** A design edition with an asset was refused even after renaming it. An edition without the asset passed that stage. A separate image-focused plugin kept its asset. **Advice.** Check placement, contents, references and listing preferences before deciding. Whether a missing logo can be added later depends on the current process.
- **Observed.** A dense edition of about 483 KiB timed out twice. A reduced edition of about 348 KiB passed that step. Roughly 500 KiB was a Community budget in these submissions. **Inferred.** Size or complexity may contribute. The figures do not establish a guaranteed threshold.
- **Observed.** A Community pack met a dependency objection. Another workflow used external scripts, followed instructions outside its package and offered additional software. The revised edition genuinely removed those paths. **Advice.** Check current eligibility, and ensure any smaller edition performs its promised task by itself.
- **Observed.** Prose describing interface preferences triggered review. A workflow using multiple independent AI sessions was changed to sequential reviews in one session. Its report disclosed the reduced independence. Only the harmless wording was rephrased.
- **Observed.** An earlier publisher saw an open submission replaced. **Official, submission guide.** Different folders in a repository can have separate submissions. Confirm the organisation, folder and existing entry before moving anything.
- **Observed.** Local advice to include setup commands or provide an asset can conflict with a particular portal decision. Review the actual severity and product requirements before accepting a suggestion.

## Using this evidence

For each case keep the artifact identity, message, comparison, changes tried together, observed outcome and remaining uncertainty. Prefer a new reproducible test over a permanent rule derived from one incident.
