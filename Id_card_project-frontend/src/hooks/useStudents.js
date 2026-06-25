import { useState, useEffect, useCallback } from 'react';
import { getStudents, getOrgs, deleteStudent } from '../utils/storage';

export function useStudents() {
  const [students, setStudents] = useState([]);
  const [orgs, setOrgs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [s, o] = await Promise.all([getStudents(), getOrgs()]);
      setStudents(Array.isArray(s) ? s : []);
      setOrgs(Array.isArray(o) ? o : []);
    } catch (err) {
      setError(err.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { reload(); }, [reload]);

  const remove = useCallback(async (id) => {
    if (!window.confirm('Remove this student?')) return false;
    await deleteStudent(id);
    reload();
    return true;
  }, [reload]);

  return { students, orgs, loading, error, reload, remove };
}
