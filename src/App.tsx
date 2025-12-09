import { useState, useCallback, useMemo } from 'react';
import {
  Typography,
  Alert,
  TextField,
  Box,
  Stack,
  Divider,
} from '@mui/material';
import './styles.css';
import { parseElementInput } from './utils/element-parser';
import { ElementRenderer } from './components/ElementRenderer';
import { FormValues, RenderableElement } from './types/element-drawer.types';

/**
 * Default example input to show users the expected format
 */
const DEFAULT_INPUT = `1;1;gender;SELECT;Male,Female
2;1;firstName;TEXT_INPUT;Enter your first name`;

/**
 * Main App component for the Element Drawer application
 * Allows users to define form elements using a string format and renders them dynamically
 */
export default function App(): React.ReactElement {
  const [inputValue, setInputValue] = useState<string>(DEFAULT_INPUT);
  const [formValues, setFormValues] = useState<FormValues>({});

  /**
   * Parse the input and get elements with any validation errors
   */
  const { elements, errors } = useMemo<{
    elements: RenderableElement[];
    errors: string[];
  }>(() => {
    if (!inputValue.trim()) {
      return { elements: [], errors: [] };
    }
    return parseElementInput(inputValue);
  }, [inputValue]);

  /**
   * Handle input text changes
   */
  const handleInputChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setInputValue(event.target.value);
    },
    []
  );

  /**
   * Handle form value changes from rendered elements
   */
  const handleFormValueChange = useCallback((label: string, value: string) => {
    setFormValues((prev) => ({
      ...prev,
      [label]: value,
    }));
  }, []);

  return (
    <Box className="element-drawer" sx={{ p: 3, maxWidth: 900, mx: 'auto' }}>
      <Typography variant="h3" gutterBottom>
        Create an Element Drawer
      </Typography>

      <Alert severity="info" sx={{ mb: 3, textAlign: 'left' }}>
        <Typography variant="h6" gutterBottom>
          Enter strings with the following format:
        </Typography>

        <Typography
          variant="caption"
          component="p"
          sx={{ mb: 2, fontFamily: 'monospace', fontSize: '0.85rem' }}
        >
          rowNumber;columnNumber;inputLabel;inputType;inputOptions
        </Typography>

        <Typography variant="body1" gutterBottom>
          Example:
        </Typography>

        <Stack spacing={1} sx={{ mb: 2 }}>
          <Typography
            variant="caption"
            component="p"
            sx={{ fontFamily: 'monospace' }}
          >
            1;1;gender;SELECT;Male,Female
          </Typography>
          <Typography
            variant="caption"
            component="p"
            sx={{ fontFamily: 'monospace' }}
          >
            2;1;firstName;TEXT_INPUT;Enter your first name
          </Typography>
        </Stack>

        <Divider sx={{ my: 2 }} />

        <Box component="ul" sx={{ pl: 2, m: 0 }}>
          <Typography variant="caption" component="li">
            <strong>rowNumber</strong> - Row position of the element (1, 2, 3...)
          </Typography>
          <Typography variant="caption" component="li">
            <strong>columnNumber</strong> - Column position of the element (1, 2, 3...)
          </Typography>
          <Typography variant="caption" component="li">
            <strong>inputLabel</strong> - Label text of the input element
          </Typography>
          <Typography variant="caption" component="li">
            <strong>inputType</strong> - Input type (SELECT or TEXT_INPUT)
          </Typography>
          <Typography variant="caption" component="li">
            <strong>inputOptions</strong> - For SELECT: comma-separated options. For
            TEXT_INPUT: placeholder text
          </Typography>
        </Box>
      </Alert>

      <TextField
        label="Element Drawer Input"
        placeholder="Enter element definitions (one per line)"
        multiline
        rows={5}
        fullWidth
        value={inputValue}
        onChange={handleInputChange}
        sx={{ mt: 2 }}
      />

      {errors.length > 0 && (
        <Alert severity="error" sx={{ mt: 2, textAlign: 'left' }}>
          <Typography variant="subtitle2" gutterBottom>
            Validation Errors:
          </Typography>
          <Box component="ul" sx={{ pl: 2, m: 0 }}>
            {errors.map((error, index) => (
              <Typography key={index} variant="caption" component="li">
                {error}
              </Typography>
            ))}
          </Box>
        </Alert>
      )}

      <ElementRenderer
        elements={elements}
        formValues={formValues}
        onValueChange={handleFormValueChange}
      />

      {elements.length > 0 && Object.keys(formValues).length > 0 && (
        <Alert severity="success" sx={{ mt: 3, textAlign: 'left' }}>
          <Typography variant="subtitle2" gutterBottom>
            Current Form Values:
          </Typography>
          <Box
            component="pre"
            sx={{
              fontFamily: 'monospace',
              fontSize: '0.85rem',
              m: 0,
              whiteSpace: 'pre-wrap',
            }}
          >
            {JSON.stringify(formValues, null, 2)}
          </Box>
        </Alert>
      )}
    </Box>
  );
}
