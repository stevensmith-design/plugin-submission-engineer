# Preflight by submission type

Use this as a worksheet. The official items reflect Anthropic's submission guide, pre-submission checklist, manifest reference, publishing guide and Software Directory Policy reviewed on 30 December 2026. Refresh the relevant page before relying on it. The publisher's portal determines the actual outcome.

For each item record the result, file or other evidence and next action. Use **unverified** wherever access, data or a tool is missing. A check of a few files is a sample.

## 1. Establish the scope

- **Official, publishing guide.** Confirm the submitting account has an eligible plan and role. Check which organisation should own this repository and folder. Use the existing submission for that combination. Different plugin folders in one repository can have separate submissions.
- **Official, submission guide.** Check connected GitHub write access, exact repository, folder and tracked branch or tag. A public repository can validate before access is confirmed. A private repository requires app access and consent to share source for scanning. Publication requires a public repository. Never expose a private working repository just to list one folder.
- **Advice.** For planning, document the intended scope and defer artifact checks. For existing work, record the commit and inventory the actual distributed files, including unchanged files, hidden metadata, generated references, examples, notices and assets. Inspect as data. Do not execute unfamiliar content.

## 2. Inspect the candidate

**Official, pre-submission checklist**

1. Check the repository as well as the plugin. Review archive limits, file count, folder spelling, case collisions, reserved device names, operating system debris, export exclusions and content rewriting. Check for symbolic links, submodules and large-file pointers. Keep component paths inside the package.
2. Verify readable source, manifest structure, field types, component locations and skill descriptions. Descriptions must be single text values. Check the name against current reserved and existing names, brand confusion and publisher identity. Use a distinctive name with lowercase letters, digits and hyphens.
3. Confirm at least 40 words outside code blocks in the readme and a license file or manifest license. Check version, description, author, listing links and declared connections. Distinguish missing metadata warnings from blockers. Verify links manually when appropriate. Avoid opening addresses from untrusted files.
4. Check file sizes and counts. A non-image, non-font file of 256 KiB or more, or over 512 files, can require human review. Check the current rules for each component and the publisher's status. A hold is a separate outcome from a refusal.
5. Trace actual behaviour through all included components. Identify local execution, remote content, external instructions, background actions, data flows, credentials, permission changes and cross-plugin dependencies. Match them against the current policy and the public description. Review unclear or unexplained behaviour before proposing text edits.

**Observed or inferred risks, see field notes**

- **Command wording, first submissions and updates.** Inspect every text file, including the top-level readme, manifest values, skill descriptions, headings and examples. Look for setup steps, package managers, shell instructions and command prefixes even in ordinary prose. For the Plugin Submission Engineer case, look for the word Claude immediately followed by the singular word plugin, ignoring case and allowing spaces or a line break. Flag each location for review even if no action follows. This is a hypothesis. Check what the text actually does before recommending a change.
- **Addresses, observed in that decision.** Web addresses alone were allowed for a first listing. For a text update, the notice described an exception only for addresses confined to the top-level readme, changelog, license or manifest link fields such as the homepage, provided no other text names those files or fields. Check those mentions before relying on the exception. Still compare new addresses separately in section 3.
- Check Markdown structure throughout. Include backtick and tilde fences of three or more characters, longer outer fences, language labels, indented blocks, nested lists and quotes. Distinguish inline formatting from blocks. A parser can confirm structure. A visual check alone has limited coverage.
- Check automated actions, command examples, package names, variables, configuration filenames, lifecycle events, other AI sessions, character escapes, address-like expressions and unusual link syntax including spaces in a target. Record matching text and its actual purpose. A reference in an example may be harmless.
- Review each asset against the published edition. If a finding names an asset, inspect its origin, contents and references. Incidental byte matches or ordinary design vocabulary alone do not justify changing it.

## 3. Compare an update with the published edition

**Advice derived from the December cases.** Use two clean snapshots with the same plugin identity. Record their versions and commits. If the exact published snapshot is unavailable, mark the comparison unverified. Keep any comparison to a previous attempt separately labelled.

1. Inventory every address in both snapshots, including the readme, release notes, notices, license and each manifest field. Compare destinations across the package and by file and field.
2. Compare literal forms too. Check bare versus linked, case, trailing punctuation, slash, query, fragment and movement to a different location. Record additions, removals and replacements. A matching destination alone cannot clear this check.
3. Separately list new relative links, dotted filenames, domain-like examples and strings containing an at sign. Treat these as investigation candidates. Inspect unchanged files too when the message mentions existing content. Check each local reference still resolves after any conversion.
4. Compare asset contents, meaningful version changes and behaviour. Preserve accurate disclosures even if a new destination needs human review. Report changes to the publisher for any required notification.

## 4. Verify the result

- **Official, directory policy.** Check supported use cases, meaningful descriptions, at least three working prompt examples or use cases, contact and support arrangements, troubleshooting, test access where relevant and applicable privacy disclosures. Check ownership and permission for connected resources. Confirm the publisher can answer data handling and compliance questions accurately.
- **Official, pre-submission checklist.** Test loading on the intended surfaces and compare the results on actual tasks with and without the plugin. Check a failure or unavailable input as well as the main workflow. Record what remains untested.
- **Advice.** Validate the plugin folder itself. Record local checks, portal validation, security scan, review and publication separately. Recheck the validated commit after a push. For an affected version or existing appeal, follow the investigation workflow before any change.
- **Handoff.** Give the publisher the folder, commit, current status, remaining issues and action to take. Only they confirm the portal answers and take external actions.
