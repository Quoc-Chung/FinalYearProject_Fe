import { useState, useEffect } from "react"
import { createRoot } from "react-dom/client"
import { Provider } from "react-redux"
import { PersistGate } from "redux-persist/integration/react"
import { ThemeProvider } from "next-themes" 

import { store, persistor } from "./store/store.ts"
import App from "./App.tsx"
import "./index.css"
import { Toaster } from "@/components/ui/sonner"

function AppWrapper() {
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])

  if (!isClient) {
    return null
  }

  return (
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <PersistGate loading={null} persistor={persistor}>
        <Toaster />
        <App />
      </PersistGate>
    </ThemeProvider>
  )
}

createRoot(document.getElementById("root")!).render(
  <Provider store={store}>
    <AppWrapper />
  </Provider>
)