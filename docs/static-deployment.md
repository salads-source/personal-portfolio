# Portfolio deployment

A merge into `master` starts [CI](../.github/workflows/ci.yml). Follow the [workflow runs](https://github.com/salads-source/personal-portfolio/actions/workflows/ci.yml) to see the verified commit. No local AWS login or manual upload is needed.

## Release flow

1. GitHub [rules](https://github.com/salads-source/personal-portfolio/settings/rules) require an up-to-date PR with a passing GitHub Actions `build` check. No second reviewer is required. Keep the rules active because [push](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#push) also runs on direct commits.
2. PRs, manual runs and master pushes install locked dependencies, lint, build and test the export and deployment order. Only a push to `master` saves the [static export](../next.config.mjs) as a [workflow artifact](https://docs.github.com/en/actions/tutorials/store-and-share-data) for 14 days and can enter production. Everything in `out/` is public site content.
3. The deploy job downloads the same artifact. A [production queue](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-workflow-concurrency) serializes releases without interrupting an upload. After entering the queue, jobs skip publishing if their commit is no longer the master tip. If the newest build fails, the last published version stays live.
4. The [publisher](../.github/scripts/deploy.sh) uploads hashed assets first, then mutable files and other HTML, then `index.html`. It never deletes older files. This protects browsers using earlier HTML. Check retained versions and unused files periodically for storage costs and explicitly retire files that should no longer be public.
5. The job [invalidates](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Invalidation.html) `/*` on the dedicated distribution and waits. The [verification script](../.github/scripts/check-export.mjs) compares the public homepage, résumé, page data and linked JS and CSS with the artifact byte for byte.

## Access and hosting

- The GitHub `production` environment permits only the branch `master`. Its variables are `AWS_DEPLOY_ROLE_ARN`, `AWS_REGION`, `SITE_BUCKET`, `CLOUDFRONT_DISTRIBUTION_ID` and `SITE_URL`. No AWS keys are stored in GitHub.
- Only the deploy job has `id-token: write`. [GitHub OIDC](https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws) provides temporary credentials for `PortfolioDeploymentRole`. Trust requires audience `sts.amazonaws.com`, the repository and owner IDs, `refs/heads/master` and subject `repo:salads-source/personal-portfolio:environment:production`. Recheck the [subject format](https://docs.github.com/en/actions/reference/security/oidc) after a rename, transfer or OIDC settings change.
- The role grants only [s3:PutObject](https://docs.aws.amazon.com/service-authorization/latest/reference/list_amazons3.html) on the site bucket's objects and [cloudfront:CreateInvalidation and cloudfront:GetInvalidation](https://docs.aws.amazon.com/service-authorization/latest/reference/list_amazoncloudfront.html) on the portfolio distribution.
- CloudFront serves the private, versioned S3 bucket through [Origin Access Control](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-restricting-access-to-s3.html). Mutable files use `no-cache`, subject to the existing [cache policy's minimum TTL](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Expiration.html) of one second. Hashed assets use one year. The [default root object](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/DefaultRootObject.html) is `index.html`. Check directory routing before adding nested pages.

## Troubleshooting and rollback

- **Before merging**, run `corepack pnpm lint`, `corepack pnpm build`, `node .github/scripts/check-export.mjs` and `bash tests/deploy.sh`. The deployment test uses a mock AWS CLI.
- **Failed release** — Uploads are not atomic. Check the failed step and the live site. After correcting a transient issue, re-run the failed job on the latest master **push** run. A manual workflow dispatch only builds. If the artifact expired, re-run all jobs on that push.
- **Bad release** — Revert the offending change in a PR, retain the deployment workflow and merge after CI passes. Check the new release summary. Re-running an old commit cannot override a newer master tip.
- **Emergency recovery** — If automation itself is broken, pause deployments, wait for active uploads to stop and download a verified previous artifact into a clean `out/` directory. With a separately authorized operator session and the production region, bucket, distribution and URL set, run the local export check, `bash .github/scripts/deploy.sh` and `node .github/scripts/check-export.mjs "$SITE_URL"`. Reconcile master before resuming automation.
