/**
 * Supported input types for the Element Drawer
 */
export type ElementInputType = 'SELECT' | 'TEXT_INPUT';

/**
 * Represents a parsed element definition from the input string
 */
export interface ElementDefinition {
  rowNumber: number;
  columnNumber: number;
  inputLabel: string;
  inputType: ElementInputType;
  inputOptions: string;
}

/**
 * Represents the parsed options for different input types
 */
export interface ParsedElementOptions {
  /** For SELECT: array of option values */
  selectOptions?: string[];
  /** For TEXT_INPUT: placeholder text */
  placeholder?: string;
}

/**
 * Represents an element with its parsed options ready for rendering
 */
export interface RenderableElement extends ElementDefinition {
  parsedOptions: ParsedElementOptions;
}

/**
 * Represents the form values state - keyed by element label
 */
export interface FormValues {
  [label: string]: string;
}

/**
 * Validation result for a single input line
 */
export interface ValidationResult {
  isValid: boolean;
  error?: string;
  element?: ElementDefinition;
}

