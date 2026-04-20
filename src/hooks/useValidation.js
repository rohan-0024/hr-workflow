/* ── useValidation Hook ── */

import { useMemo } from 'react';
import { validateWorkflow, getNodeErrorMap } from '../utils/graphValidator';

export default function useValidation(nodes, edges) {
  const validation = useMemo(() => {
    if (nodes.length === 0) return { isValid: true, errors: [], nodeErrorMap: new Map() };
    const result = validateWorkflow(nodes, edges);
    return {
      ...result,
      nodeErrorMap: getNodeErrorMap(result.errors),
    };
  }, [nodes, edges]);

  return validation;
}
