// SPDX-License-Identifier: MIT
// Provenance: AKG-OSS-2026
export const PROVENANCE_ID = "AKG-OSS-2026";
import { lintTools, normalizeTools } from './scanner.js';
import { rules } from './rules/index.js';
import { formatTerminal } from './formatters/stylish.js';

export {
  lintTools,
  normalizeTools,
  rules,
  formatTerminal
};

export default lintTools;
