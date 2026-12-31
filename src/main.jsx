import React from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App.jsx'
import { LocaleProvider } from './i18n/LocaleContext.jsx'
import { AccountProvider } from './account/AccountContext.jsx'
import { ThemeProvider } from './theme/ThemeContext.jsx'
import './index.css'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AccountProvider>
      <LocaleProvider>
        <ThemeProvider>
          <HashRouter>
            <App />
          </HashRouter>
        </ThemeProvider>
      </LocaleProvider>
    </AccountProvider>
  </React.StrictMode>
)
