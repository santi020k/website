# Change files

Add a change file to each pull request that should produce a new website version:

```bash
pnpm changeset          # runs quality release add
quality release status  # shows the version the pending files produce
```

Choose `patch`, `minor`, or `major` for the private `website` package and write
a visitor-focused summary. Documentation, test, and CI-only changes do not need
a change file unless they should appear in a website release.

After changes land on `main`, the Release workflow runs `quality release pr`,
which versions the pending files on `release/next` and opens or updates its pull
request. Merging that pull request updates `package.json` and `CHANGELOG.md`; the
same workflow then creates the matching `vX.Y.Z` tag and GitHub Release.
