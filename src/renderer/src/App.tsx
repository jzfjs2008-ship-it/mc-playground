import { lazy, Suspense } from 'react'
import { Routes, Route, Link, useLocation } from 'react-router-dom'

const DebugPage = lazy(() => import('./pages/DebugPage'))
const TestPage = lazy(() => import('./pages/TestPage'))
const RegistryPage = lazy(() => import('./pages/RegistryPage'))
const SettingsPage = lazy(() => import('./pages/SettingsPage'))

function LoadingFallback() {
  return (
    <div className="flex-1 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
        <p className="text-gray-400">Loading...</p>
      </div>
    </div>
  )
}

function App() {
  const location = useLocation()

  const navItems = [
    { path: '/', label: 'Debug', icon: '🔧' },
    { path: '/test', label: 'Test', icon: '🧪' },
    { path: '/registry', label: 'Registry', icon: '📦' },
    { path: '/settings', label: 'Settings', icon: '⚙️' },
  ]

  return (
    <div className="h-screen flex bg-gray-900 text-white">
      <aside className="w-64 bg-gray-800 border-r border-gray-700 flex flex-col" role="navigation" aria-label="Main navigation">
        <div className="p-6 border-b border-gray-700">
          <h1 className="text-xl font-bold">MCPlayground</h1>
          <p className="text-xs text-gray-400 mt-1">MCP Developer Workbench</p>
        </div>
        
        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            {navItems.map((item) => (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors ${
                    location.pathname === item.path
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  <span className="text-lg">{item.icon}</span>
                  <span className="font-medium">{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="p-4 border-t border-gray-700">
          <div className="text-xs text-gray-500">
            <p>Version 0.1.0</p>
            <p className="mt-1">© 2026 MCPlayground</p>
          </div>
        </div>
      </aside>

      <main className="flex-1 overflow-hidden">
        <Suspense fallback={<LoadingFallback />}>
          <Routes>
            <Route path="/" element={<DebugPage />} />
            <Route path="/test" element={<TestPage />} />
            <Route path="/registry" element={<RegistryPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Routes>
        </Suspense>
      </main>
    </div>
  )
}

export default App
