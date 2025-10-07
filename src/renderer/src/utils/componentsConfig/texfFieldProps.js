export const textFieldProps = {
  size: 'small',
  InputLabelProps: {
    sx: {
      color: '#8a8888',
      fontFamily: 'Poppins, sans-serif',
      fontWeight: 500,
      fontSize: '0.875rem',
      '&.Mui-focused': {
        color: '#bdbcbc'
      }
    }
  },
  sx: {
    backgroundColor: '#22262c',
    color: '#ffffff',
    borderRadius: '8px',
    textAlign: 'left',
    '& input': { color: 'white' },
    '& textarea': { color: 'white' },
    '& .MuiSelect-select': { color: 'white' },
    '& .MuiOutlinedInput-root': {
      '& fieldset': {
        borderColor: 'none'
      },
      '&:hover fieldset': {
        borderColor: 'none'
      },
      '&.Mui-focused fieldset': {
        border: '1px solid #a19f9f',
        borderColor: '#a19f9f',
        color: '#ffffff'
      }
    }
  }
}
