import { z } from 'zod';
import {
  ElementDefinition,
  ElementInputType,
  RenderableElement,
  ValidationResult,
} from '../types/element-drawer.types';

/**
 * Zod schema for validating element input type
 */
const ElementInputTypeSchema = z.enum(['SELECT', 'TEXT_INPUT'], {
  errorMap: () => ({ message: 'inputType must be SELECT or TEXT_INPUT' }),
});

/**
 * Zod schema for validating a parsed element definition
 */
const ElementDefinitionSchema = z.object({
  rowNumber: z
    .number({
      required_error: 'rowNumber is required',
      invalid_type_error: 'rowNumber must be a number',
    })
    .int('rowNumber must be an integer')
    .positive('rowNumber must be a positive integer'),
  columnNumber: z
    .number({
      required_error: 'columnNumber is required',
      invalid_type_error: 'columnNumber must be a number',
    })
    .int('columnNumber must be an integer')
    .positive('columnNumber must be a positive integer'),
  inputLabel: z
    .string({
      required_error: 'inputLabel is required',
    })
    .min(1, 'inputLabel cannot be empty')
    .trim(),
  inputType: ElementInputTypeSchema,
  inputOptions: z.string({
    required_error: 'inputOptions is required',
  }),
});

/**
 * Zod schema for validating the raw input line format (5 semicolon-separated parts)
 */
const RawInputLineSchema = z
  .string()
  .min(1, 'Line cannot be empty')
  .refine(
    (line) => {
      const parts = line.split(';');
      return parts.length === 5;
    },
    {
      message: 'Invalid format: expected 5 parts separated by semicolons (rowNumber;columnNumber;inputLabel;inputType;inputOptions)',
    }
  );

/**
 * Validates and parses a single input line into an ElementDefinition
 * @param line - A string in format: rowNumber;columnNumber;inputLabel;inputType;inputOptions
 * @returns ValidationResult with either the parsed element or an error message
 */
export function parseElementLine(line: string): ValidationResult {
  const trimmedLine = line.trim();

  // First validate the raw line format
  const lineValidation = RawInputLineSchema.safeParse(trimmedLine);
  if (!lineValidation.success) {
    return {
      isValid: false,
      error: lineValidation.error.errors[0]?.message || 'Invalid line format',
    };
  }

  const parts = trimmedLine.split(';');
  const [rowStr, colStr, inputLabel, inputType, inputOptions] = parts;

  // Parse numbers and prepare object for schema validation
  const rawElement = {
    rowNumber: parseInt(rowStr, 10),
    columnNumber: parseInt(colStr, 10),
    inputLabel: inputLabel,
    inputType: inputType.toUpperCase(),
    inputOptions: inputOptions,
  };

  // Validate the parsed element using Zod schema
  const elementValidation = ElementDefinitionSchema.safeParse(rawElement);

  if (!elementValidation.success) {
    const firstError = elementValidation.error.errors[0];
    return {
      isValid: false,
      error: firstError?.message || 'Invalid element definition',
    };
  }

  return {
    isValid: true,
    element: elementValidation.data as ElementDefinition,
  };
}

/**
 * Parses multiple input lines and returns an array of renderable elements
 * @param input - Multi-line string with element definitions
 * @returns Object with parsed elements and any errors encountered
 */
export function parseElementInput(input: string): {
  elements: RenderableElement[];
  errors: string[];
} {
  const lines = input.split('\n').filter((line) => line.trim());
  const elements: RenderableElement[] = [];
  const errors: string[] = [];

  lines.forEach((line, index) => {
    const result = parseElementLine(line);

    if (result.isValid && result.element) {
      const renderableElement = convertToRenderableElement(result.element);
      elements.push(renderableElement);
    } else if (result.error) {
      errors.push(`Line ${index + 1}: ${result.error}`);
    }
  });

  return { elements, errors };
}

/**
 * Converts an ElementDefinition to a RenderableElement with parsed options
 * @param element - The element definition to convert
 * @returns RenderableElement with parsed options based on input type
 */
function convertToRenderableElement(element: ElementDefinition): RenderableElement {
  const parsedOptions: RenderableElement['parsedOptions'] = {};

  if (element.inputType === 'SELECT') {
    parsedOptions.selectOptions = element.inputOptions
      .split(',')
      .map((opt) => opt.trim())
      .filter((opt) => opt);
  } else if (element.inputType === 'TEXT_INPUT') {
    parsedOptions.placeholder = element.inputOptions;
  }

  return {
    ...element,
    parsedOptions,
  };
}

/**
 * Calculates the grid dimensions needed to display all elements
 * @param elements - Array of renderable elements
 * @returns Object with maxRow and maxCol values
 */
export function calculateGridDimensions(elements: RenderableElement[]): {
  maxRow: number;
  maxCol: number;
} {
  if (elements.length === 0) {
    return { maxRow: 0, maxCol: 0 };
  }

  const maxRow = Math.max(...elements.map((el) => el.rowNumber));
  const maxCol = Math.max(...elements.map((el) => el.columnNumber));

  return { maxRow, maxCol };
}

/**
 * Groups elements by their row number for easier rendering
 * @param elements - Array of renderable elements
 * @returns Map of row numbers to arrays of elements in that row
 */
export function groupElementsByRow(
  elements: RenderableElement[]
): Map<number, RenderableElement[]> {
  const rowMap = new Map<number, RenderableElement[]>();

  elements.forEach((element) => {
    const row = element.rowNumber;
    if (!rowMap.has(row)) {
      rowMap.set(row, []);
    }
    rowMap.get(row)!.push(element);
  });

  // Sort elements within each row by column number
  rowMap.forEach((rowElements) => {
    rowElements.sort((a, b) => a.columnNumber - b.columnNumber);
  });

  return rowMap;
}
