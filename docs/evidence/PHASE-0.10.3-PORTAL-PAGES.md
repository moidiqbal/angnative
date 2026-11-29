# Phase 0.10.3 evidence — hosted static docs portal (2026-11-30)

Scope: GitHub Pages publishing workflow for the already-generated static portal.
No new npm/Cargo dependency, no iOS/Mac work, no device claim.
Branch: `feat/phase-0.10.3-portal-pages` on top of `master` @ `8ffe38f`.

## What was added

- `.github/workflows/docs.yml`: on pushes to `master` touching docs/packages/
  scripts and on `workflow_dispatch`, installs frozen pnpm deps, runs
  `pnpm docs:portal && pnpm check:links`, uploads `docs/portal` as a Pages
  artifact, then deploys via `actions/deploy-pages@v4`. Uses only official
  Actions; no new package dependency.
- YAML parse check: both `build` and `deploy` jobs load with `yaml.safe_load`.

## Local gates

```
$ pnpm run docs:portal      47 entries, EXIT=0
$ pnpm run check:links      all local targets exist, EXIT=0
$ pnpm test                 430 passed / 30 files
```

## Hosted execution record

```
$ gh api repos/moidiqbal/angnative/pages            # before enablement
{"message":"Not Found", ... "status":"404"}

$ gh api -X POST repos/moidiqbal/angnative/pages \
    -f build_type=workflow -f 'source[branch]=master' -f 'source[path]=/'
{"html_url":"https://moidiqbal.github.io/angnative/","build_type":"workflow",
 "source":{"branch":"master","path":"/"},"public":true,"https_enforced":true}

$ gh workflow run docs.yml --ref master
https://github.com/moidiqbal/angnative/actions/runs/46307667369

$ gh run watch 46307667369
✓ deploy in 10s ... conclusion: success

$ curl -s https://moidiqbal.github.io/angnative/ | grep -o '<title>[^<]*</title>'
<title>AngNative docs portal</title>
```

The first push-triggered run (`46307543869`) failed before Pages was enabled
(`actions/configure-pages@v5`: "Get Pages site failed"). After enabling Pages,
the dispatched run `46307667369` succeeded, and later push runs `46307873673`
(`46cb6fd`) and `46308312798` (`e38f050`) also succeeded. Hosted URL:
**https://moidiqbal.github.io/angnative/**. GitHub logged Node 20 deprecation
annotations for official actions forced to Node 24; no repo code change was
needed.

**Post-review fix:** the first deployed portal linked to relative `../../` paths
that 404'd on Pages. `build-docs-portal.mjs` now emits absolute
`https://github.com/moidiqbal/angnative/blob/master/...` hrefs; the offline link
checker skips external URLs, so the hosted copy must be re-checked with HTTP.
Workflow trigger paths now include `README.md`, `STATUS.md` and `tasklist.txt`,
and pnpm is pinned to `10.34.9` to match `.github/workflows/ci.yml`.

Follow-up push run `46309465305` (`769f820`) completed **success**, and the
hosted index now contains absolute GitHub source hrefs. Spot check:

```
$ curl -s https://moidiqbal.github.io/angnative/ | grep -o 'href=".../blob/master/STATUS.md"'
href="https://github.com/moidiqbal/angnative/blob/master/STATUS.md"
$ curl -s -o /dev/null -w '%{http_code}' https://github.com/moidiqbal/angnative/blob/master/STATUS.md
200
```

Sample `STATUS.md`, `README.md`, `docs/ROADMAP.md` and
`docs/evidence/PHASE-0.10.3-PORTAL-PAGES.md` all returned HTTP 200.
