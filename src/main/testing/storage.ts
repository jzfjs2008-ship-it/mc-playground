import Store from 'electron-store'
import type { TestScript, TestSuite } from './types'

interface TestStore {
  scripts: Record<string, TestScript>
  suites: Record<string, TestSuite>
}

const store = new Store<TestStore>({
  defaults: {
    scripts: {},
    suites: {},
  },
})

export function saveTestScript(script: TestScript): void {
  const scripts = store.get('scripts')
  scripts[script.id] = script
  store.set('scripts', scripts)
}

export function getTestScript(id: string): TestScript | undefined {
  return store.get('scripts')[id]
}

export function getAllTestScripts(): TestScript[] {
  return Object.values(store.get('scripts'))
}

export function deleteTestScript(id: string): void {
  const scripts = store.get('scripts')
  delete scripts[id]
  store.set('scripts', scripts)
}

export function saveTestSuite(suite: TestSuite): void {
  const suites = store.get('suites')
  suites[suite.id] = suite
  store.set('suites', suites)
}

export function getTestSuite(id: string): TestSuite | undefined {
  return store.get('suites')[id]
}

export function getAllTestSuites(): TestSuite[] {
  return Object.values(store.get('suites'))
}

export function deleteTestSuite(id: string): void {
  const suites = store.get('suites')
  delete suites[id]
  store.set('suites', suites)
}
