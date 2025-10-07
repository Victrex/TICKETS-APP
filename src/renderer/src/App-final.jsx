import { useContext } from 'react'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import { CssBaseline } from '@mui/material'
import TitleBar from './components/TitleBar'
import Home from './components/Home'
import { AppContext, AppProvider } from './context/AppContext'

// Crear tema oscuro para Material UI
const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#1976d2',
      light: '#42a5f5',
      dark: '#1565c0'
    },
    secondary: {
      main: '#4caf50',
      light: '#81c784',
      dark: '#388e3c'
    },
    background: {
      default: '#282C34',
      paper: '#1e1e1e'
    },
    text: {
      primary: '#ffffff',
      secondary: 'rgba(255, 255, 255, 0.7)'
    }
  }
})

// Componente interno que consume el contexto
function AppContent() {
  const { isZenMode } = useContext(AppContext)

  return (
    <>
      {!isZenMode && <TitleBar />}
      <div
        style={{
          marginTop: '32px',
          height: 'calc(100vh - 32px)',
          backgroundColor: '#16191D'
        }}
      >
        <Home />
      </div>
    </>
  )
}

function App() {
  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline />
      <AppProvider>
        <AppContent />
      </AppProvider>
    </ThemeProvider>
  )
}

export default App
