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
$ pnpm run docs:portal      44+ entries, EXIT=0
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
the dispatched run succeeded. Hosted URL: **https://moidiqbal.github.io/angnative/**.
GitHub logged Node 20 deprecation annotations for official actions forced to
Node 24; no repo code change was needed.
