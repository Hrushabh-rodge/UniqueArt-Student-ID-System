import { useState, useEffect, useCallback } from 'react';
import { getOrgs, deleteOrg } from '../utils/storage';

export function useOrgs() {
  const [orgs, setOrgs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getOrgs();
      setOrgs(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Failed to load organizations');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { reload(); }, [reload]);

  const remove = useCallback(async (id) => {
    if (!window.confirm('Delete this institution and all students?')) return false;
    await deleteOrg(id);
    reload();
    return true;
  }, [reload]);

  return { orgs, loading, error, reload, remove };
}
