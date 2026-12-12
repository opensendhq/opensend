import {
  DASHBOARD_SDK_INPUTS_FILE,
  DASHBOARD_SDK_METHODS_FILE,
  DASHBOARD_SDK_TYPES_FILE,
} from '#api/constants/dashboard-sdk'
import { dashboardToolName, methodSchemaOf } from '#api/lib/dashboard/catalog'
import { dashboardSdkMethods, dashboardToolMethods } from '#api/lib/dashboard/methods'
import { sdkInputsFile, sdkMethodsFile } from '#api/lib/dashboard/sdk-files'
import { sdkTypesFile } from '#api/lib/dashboard/sdk-types'
import { sdkLanguageFiles } from '#api/lib/sdk-languages/languages'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const repository = resolve(dirname(fileURLToPath(import.meta.url)), '../../..')
const root = resolve(repository, 'packages/opensend/constants')
const typesRoot = resolve(root, '../types/interfaces')
const methods = dashboardSdkMethods()

writeFileSync(resolve(root, DASHBOARD_SDK_METHODS_FILE), sdkMethodsFile(methods, dashboardToolMethods()))
writeFileSync(
  resolve(root, DASHBOARD_SDK_INPUTS_FILE),
  sdkInputsFile(methods.map((method) => ({ method, schema: methodSchemaOf(method.input) }))),
)
writeFileSync(resolve(typesRoot, DASHBOARD_SDK_TYPES_FILE), sdkTypesFile(methods))
const languageFiles = sdkLanguageFiles()
for (const file of languageFiles) {
  const target = resolve(repository, file.path)
  mkdirSync(dirname(target), { recursive: true })
  writeFileSync(target, file.content)
}
console.log(`sdk: ${methods.length} methods and their types written, the first is ${dashboardToolName(methods[0]!)}`)
console.log(`sdk: ${languageFiles.length} files of the other languages written: ${languageFiles.map((file) => file.path).join(', ')}`)
