import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import '@fontsource-variable/hanken-grotesk'
import './index.css'
import App from './App.tsx'
import { SessionProvider } from './session/SessionProvider.tsx'

// useTransitions={false}: el buscador de la bandeja guarda su texto en la dirección. Si la
// navegación se aplaza, se pierden letras al escribir rápido.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter useTransitions={false}>
      <SessionProvider>
        <App />
      </SessionProvider>
    </BrowserRouter>
  </StrictMode>,
)
