# Mac-format backup for santi020k/website

This is a recovery branch, not a deployment or an app branch.

The files and history for your primary checkout are intact at commit **f69b1d3233303b8c68481cfa706413e1fa4e3df3**.

To restore it after cloning:

```sh
git fetch origin backup/mac-2026-12-07
git switch -c recovered-mac f69b1d3233303b8c68481cfa706413e1fa4e3df3
```

See recovery.json for every local branch, stash, and linked-worktree snapshot. To recreate another branch, use the recorded commit with git branch or git switch -c. Ignored files, caches, or dangling Git objects are not included. The backup branch itself holds this index only and should never be merged or deployed.
