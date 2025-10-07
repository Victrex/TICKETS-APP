import {
  Chip,
  FormControl,
  InputLabel,
  MenuItem,
  OutlinedInput,
  Select,
  useTheme,
  Box,
  ListItemText,
  Checkbox,
  styled
} from '@mui/material'
import { useEffect, useState } from 'react'
import { textFieldProps } from '../utils/componentsConfig/texfFieldProps'
import { BpCheckbox } from '../utils/Checkbox'
function getStyles(name, personName, theme) {
  return {
    fontWeight: personName.includes(name)
      ? theme.typography.fontWeightMedium
      : theme.typography.fontWeightRegular
  }
}
const ITEM_HEIGHT = 48
const ITEM_PADDING_TOP = 8
const MenuProps = {
  PaperProps: {
    style: {
      maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
      width: 250
    }
  }
}

const FilteringTickets = ({ setTickets }) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [statusSelected, setStatusSelected] = useState([])
  const [statusList, setStatusList] = useState([])
  const theme = useTheme()
  useEffect(() => {
    const fetchStatusList = async () => {
      const status = await window.api.getStatusList()
      console.log(status[0]?.name)
      setStatusList(status)
      setStatusSelected([status[0]?.name])
    }

    fetchStatusList()
  }, [])

  const handleSearch = () => {
    // Implement search logic here
    // For example, filter tickets based on the searchTerm
  }

  const handleChange = (event) => {
    const {
      target: { value }
    } = event
    setStatusSelected(
      // On autofill we get a stringified value.
      typeof value === 'string' ? value.split(',') : value
    )
    // Implement filter logic here
    // For example, filter tickets based on the selected statuses
  }

  return (
    <div>
      <FormControl sx={{ m: 1, width: 300 }}>
        <InputLabel
          id="demo-multiple-chip-label"
          size="small"
          sx={{
            color: '#9fa1a1 !important',
            fontFamily: 'Poppins',
            fontWeight: 600,
            border: 'none',
            outline: 'none'
          }}
        >
          Filtrar por
        </InputLabel>
        <Select
          labelId="demo-multiple-chip-label"
          id="demo-multiple-chip"
          multiple
          value={statusSelected}
          onChange={handleChange}
          input={<OutlinedInput id="select-multiple-chip" label="Chip" />}
          {...textFieldProps}
          renderValue={(selected) => {
            console.log(selected)
            return (
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                {selected.length > 0 &&
                  selected?.map((value) => (
                    <Chip
                      key={value}
                      label={value}
                      sx={{
                        backgroundColor: '#9fa1a1',
                        color: '#282C34',
                        fontFamily: 'Poppins ',
                        fontStyle: 'bold !important',
                        fontWeight: 600
                      }}
                      size="small"
                    />
                  ))}
              </Box>
            )
          }}
          MenuProps={MenuProps}
        >
          {statusList?.map((status, index) => (
            <MenuItem
              key={index}
              value={status.name}
              style={getStyles(status.name, statusSelected, theme)}
            >
              <Checkbox checked={statusSelected.includes(status.name)} />
              <ListItemText
                primary={status.name}
                sx={{ '& span': { fontFamily: 'Poppins', fontSize: '0.875rem' } }}
              />
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </div>
  )
}

export default FilteringTickets
