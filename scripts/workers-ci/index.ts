import { WORKERS_CI_REFUSAL, WORKERS_CI_VARIABLE } from '@/workers-ci/constants'

if (!process.env[WORKERS_CI_VARIABLE]) {
  process.stderr.write(`${WORKERS_CI_REFUSAL}\n`)
  process.exit(1)
}
