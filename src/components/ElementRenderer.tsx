import React from 'react';
import {
  Box,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Paper,
  Typography,
} from '@mui/material';
import { RenderableElement, FormValues } from '../types/element-drawer.types';
import {
  calculateGridDimensions,
  groupElementsByRow,
} from '../utils/element-parser';

interface ElementRendererProps {
  /** Array of elements to render */
  elements: RenderableElement[];
  /** Current form values */
  formValues: FormValues;
  /** Callback when a form value changes */
  onValueChange: (label: string, value: string) => void;
}

/**
 * Renders a single form element based on its type
 */
function renderFormElement(
  element: RenderableElement,
  value: string,
  onChange: (value: string) => void
): React.ReactNode {
  const { inputType, inputLabel, parsedOptions } = element;

  if (inputType === 'TEXT_INPUT') {
    return (
      <TextField
        label={inputLabel}
        placeholder={parsedOptions.placeholder || ''}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        fullWidth
        variant="outlined"
        size="small"
      />
    );
  }

  if (inputType === 'SELECT') {
    const options = parsedOptions.selectOptions || [];
    return (
      <FormControl fullWidth size="small">
        <InputLabel id={`${inputLabel}-label`}>{inputLabel}</InputLabel>
        <Select
          labelId={`${inputLabel}-label`}
          label={inputLabel}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        >
          <MenuItem value="">
            <em>Select...</em>
          </MenuItem>
          {options.map((option) => (
            <MenuItem key={option} value={option}>
              {option}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    );
  }

  return null;
}

/**
 * Component that renders form elements in a grid layout based on their row/column positions
 */
export function ElementRenderer({
  elements,
  formValues,
  onValueChange,
}: ElementRendererProps): React.ReactElement | null {
  if (elements.length === 0) {
    return null;
  }

  const { maxRow, maxCol } = calculateGridDimensions(elements);
  const rowMap = groupElementsByRow(elements);

  // Create array of row numbers in order
  const rows = Array.from({ length: maxRow }, (_, i) => i + 1);

  return (
    <Paper elevation={2} sx={{ p: 3, mt: 3 }}>
      <Typography variant="h6" gutterBottom>
        Generated Form
      </Typography>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: `repeat(${maxCol}, 1fr)`,
          gap: 2,
        }}
      >
        {rows.map((rowNum) => {
          const rowElements = rowMap.get(rowNum) || [];
          
          // Create column slots for this row
          const columnSlots = Array.from({ length: maxCol }, (_, i) => i + 1);
          
          return columnSlots.map((colNum) => {
            const element = rowElements.find((el) => el.columnNumber === colNum);
            
            return (
              <Box
                key={`${rowNum}-${colNum}`}
                sx={{
                  gridRow: rowNum,
                  gridColumn: colNum,
                  minHeight: 56,
                }}
              >
                {element &&
                  renderFormElement(
                    element,
                    formValues[element.inputLabel] || '',
                    (value) => onValueChange(element.inputLabel, value)
                  )}
              </Box>
            );
          });
        })}
      </Box>
    </Paper>
  );
}

export default ElementRenderer;

