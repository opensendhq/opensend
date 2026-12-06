import {
  DASHBOARD_SDK_INPUTS_FILE,
  DASHBOARD_SDK_METHODS_FILE,
  DASHBOARD_SDK_TYPES_FILE,
} from '#api/constants/dashboard-sdk'
import { dashboardToolName, methodSchemaOf } from '#api/lib/dashboard/catalog'
import { dashboardSdkMethods, dashboardToolMethods } from '#api/lib/dashboard/methods'
import { sdkInputsFile, sdkMethodsFile } from '#api/lib/dashboard/sdk-files'
import { sdkTypesFile } from '#api/lib/dashboard/sdk-types'
import { writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../../packages/opensend/constants')
const typesRoot = resolve(root, '../types/interfaces')
const methods = dashboardSdkMethods()

writeFileSync(resolve(root, DASHBOARD_SDK_METHODS_FILE), sdkMethodsFile(methods, dashboardToolMethods()))
writeFileSync(
  resolve(root, DASHBOARD_SDK_INPUTS_FILE),
  sdkInputsFile(methods.map((method) => ({ method, schema: methodSchemaOf(method.input) }))),
)
writeFileSync(resolve(typesRoot, DASHBOARD_SDK_TYPES_FILE), sdkTypesFile(methods))
console.log(`sdk: ${methods.length} methods and their types written, the first is ${dashboardToolName(methods[0]!)}`)
