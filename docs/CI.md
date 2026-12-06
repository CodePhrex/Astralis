# CI and verified auto-merge

The privileged auto-merge workflow runs only on completion of `Astralis CI`, for a successful pull_request run from this repository. It checks that every reported job succeeded and that the current non-draft PR targeting main still matches the tested head SHA. It never checks out PR code or consumes PR artifacts. Fork PRs require manual review.

Before activating application auto-merge, configure a main branch ruleset requiring pull requests and the stable `CI gate` status check from GitHub Actions, require branches to be up to date, and disallow bypasses where practical. The future `Astralis CI` workflow must run on every PR revision, use read-only permissions, and have a final always-running CI gate job depending on every mandatory lint, typecheck, build, test and security job; it must fail if any dependency fails or is skipped. Do not use dummy passing checks. Test on a disposable PR before relying on unattended merges. GitHub token write access must be allowed by repository/organization policy. Auto-merge requests are squash merges. The workflow must be present on main before workflow_run events can trigger it.

## Gate hardening and operator acceptance

The proposed five-job gate and privileged merge handler require the exact successful run attempt, all six named jobs (including CI gate), one linked pull request, and the tested head and main base revision. A moved base, stale head, ambiguous association, non-clean merge state, draft or foreign repository must not initiate an automatic merge. Regression tests execute the actual inline shell scripts against local fixtures; they do not contact GitHub or merge anything.

Before accepting this change, an authorized repository administrator must inspect the active main protection rule. Read-only command:

```sh
gh api repos/CodePhrex/Astralis/branches/main/protection --jq '{required_status_checks,required_pull_request_reviews,enforce_admins,required_conversation_resolution,allow_force_pushes,allow_deletions}'
```

Verify required_status_checks.strict is true, CI gate is required from GitHub Actions, pull requests are mandatory, existing review and conversation requirements remain intact, and no bypass permits an unverified merge. If the API returns 403, inspect Settings > Branches > the existing main rule (or active rulesets). Preserve all existing restrictions. Do not treat a successful CI run or mergeable_state alone as proof of protection settings.

After the protected PR is accepted, validate the replacement workflow on a disposable same-repository PR. A successful run on the old main workflow is not acceptance evidence for the replacement. A new main revision may require a refreshed PR and fresh CI; do not override the gate to merge.
