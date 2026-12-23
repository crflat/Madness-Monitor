import '@coreui/coreui/dist/css/coreui.min.css'
import './assets/main.css'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import ThemeProvider from './components/providers/ThemeProvider'
import { applyTheme, getInitialTheme } from './hooks/useTheme'
import App from './App'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

applyTheme(getInitialTheme())

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: Infinity, networkMode: 'always', retry: false },
    mutations: { networkMode: 'always' }
  }
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </ThemeProvider>
  </StrictMode>
)
