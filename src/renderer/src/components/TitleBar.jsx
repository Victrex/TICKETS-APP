import CropSquareRoundedIcon from '@mui/icons-material/CropSquareRounded'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import { AppContext } from '../context/AppContext'
import { useContext } from 'react'
import logo from '../assets/logo.png'
import { Minus } from 'lucide-react'
const TitleBar = () => {
  const { isZenMode } = useContext(AppContext)
  const barStyles = {
    display: 'flex',
    width: '100%',
    alignItems: 'center',
    padding: '0 12px',
    backgroundColor: '#16191dc3',
    height: '32px',
    userSelect: 'none',
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 9000
  }

  return (
    <div className="titlebar" style={barStyles}>
      {isZenMode && (
        <div
          className="drag flex-3"
          style={{
            flexGrow: 1,
            fontWeight: '600',
            color: '#ffffff',
            textAlign: 'center'
          }}
        >
          Modo Zen Activado
        </div>
      )}

      {!isZenMode && (
        <>
          <div
            className="drag flex-3"
            style={{
              flexGrow: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-start',
              gap: 8
            }}
          >
            <img
              src={logo}
              alt="TickCoders"
              draggable={false}
              style={{
                height: 18,
                objectFit: 'contain',
                filter: 'drop-shadow(0 0 4px rgba(99,102,241,0.45))',
                opacity: 0.95
              }}
            />
          </div>
          <div className="controls flex gap-2 flex-1" style={{ flexGrow: 0 }}>
            <button onClick={() => window.api.minimize()} className="titleBarBtn p-1 rounded hover:bg-slate-700/30 hover:text-green-200">
              <Minus size={20} />
            </button>
            <button
              onClick={() => window.api.maximize()}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              className="titleBarBtn p-1 rounded hover:bg-slate-700/30 hover:text-blue-200"
            >
              <CropSquareRoundedIcon />
            </button>
            <button
              onClick={() => window.api.close()}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              className="titleBarBtn transition p-1 hover:bg-red-500/20 hover:text-red-500 rounded"
            >
              <CloseRoundedIcon style={{ '&:hover': { color: '#ff5c5c' } }} />
            </button>
          </div>
        </>
      )}
    </div>
  )
}

export default TitleBar
