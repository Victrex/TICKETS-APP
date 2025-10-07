import CropSquareRoundedIcon from '@mui/icons-material/CropSquareRounded'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import CloseFullscreenRoundedIcon from '@mui/icons-material/CloseFullscreenRounded'
import { AppContext } from '../context/AppContext'
import { useContext } from 'react'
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
          <div className="drag flex-3" style={{ flexGrow: 1, fontWeight: '600' }}>
            TikCoders
          </div>
          <div className="controls flex gap-2 flex-1" style={{ flexGrow: 0 }}>
            <button
              onClick={() => window.api.minimize()}
              style={{
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              className="titleBarBtn"
            >
              <CloseFullscreenRoundedIcon />
            </button>
            <button
              onClick={() => window.api.maximize()}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              className="titleBarBtn"
            >
              <CropSquareRoundedIcon />
            </button>
            <button
              onClick={() => window.api.close()}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              className="titleBarBtn"
            >
              <CloseRoundedIcon />
            </button>
          </div>
        </>
      )}
    </div>
  )
}

export default TitleBar
