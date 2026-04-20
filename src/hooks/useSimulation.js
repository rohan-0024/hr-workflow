/* ── useSimulation Hook ── */

import { useState, useCallback } from 'react';
import { simulateWorkflow } from '../api';
import { serializeWorkflow } from '../utils/serializer';

export default function useSimulation() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const runSimulation = useCallback(async (nodes, edges) => {
    try {
      setLoading(true);
      setError(null);
      setResult(null);

      const workflowData = serializeWorkflow(nodes, edges);
      const simResult = await simulateWorkflow(workflowData);
      setResult(simResult);
      return simResult;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const clearResult = useCallback(() => {
    setResult(null);
    setError(null);
  }, []);

  return { result, loading, error, runSimulation, clearResult };
}
