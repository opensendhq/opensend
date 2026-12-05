import { DASHBOARD_SDK_INPUTS_FILE, DASHBOARD_SDK_METHODS_FILE } from '#api/constants/dashboard-sdk'
import { dashboardToolName, methodSchemaOf } from '#api/lib/dashboard/catalog'
import { dashboardMethods } from '#api/lib/dashboard/methods'
import { sdkInputsFile, sdkMethodsFile } from '#api/lib/dashboard/sdk-files'
import { writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../../packages/opensend/constants')
const methods = dashboardMethods()

writeFileSync(resolve(root, DASHBOARD_SDK_METHODS_FILE), sdkMethodsFile(methods))
writeFileSync(
  resolve(root, DASHBOARD_SDK_INPUTS_FILE),
  sdkInputsFile(methods.map((method) => ({ method, schema: methodSchemaOf(method.input) }))),
)
console.log(`sdk: ${methods.length} methods written, the first is ${dashboardToolName(methods[0]!)}`)
