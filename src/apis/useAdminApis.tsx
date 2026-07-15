import { useCallback } from 'react';
import { useApiRequest } from './useApiRequest';

export const useAdminApis = () => {
  const { fetchData, loading, apiError, data } = useApiRequest();

  // ─── Dashboard ───────────────────────────────────────────
  const dashboardTotalCollection = useCallback(async () => {
    fetchData({ url: 'api/dashboard/adminDashboard', method: 'get' });
  }, [fetchData]);

  // ─── Projects ────────────────────────────────────────────
  const createProject = useCallback(async ({ payload }: any) => {
    fetchData({ url: 'api/projects/', method: 'post', payload });
  }, [fetchData]);

  const getAllProjects = useCallback(async () => {
    fetchData({ url: 'api/projects/', method: 'get' });
  }, [fetchData]);

  const updateProject = useCallback(async (projectId: string, { payload }: any) => {
    fetchData({ url: `api/projects/${projectId}`, method: 'post', payload });
  }, [fetchData]);

  const getProjectsByInspectorId = useCallback(async (inspectorId: string) => {
    fetchData({ url: `api/projects/inspectors/${inspectorId}`, method: 'get' });
  }, [fetchData]);

  // ─── Inspectors ──────────────────────────────────────────
  const createInspector = useCallback(async ({ payload }: any) => {
    fetchData({ url: 'api/inspectors', method: 'post', payload });
  }, [fetchData]);

  const getAllInspectors = useCallback(async () => {
    fetchData({ url: 'api/inspectors/', method: 'get' });
  }, [fetchData]);

  const getInspectorById = useCallback(async (id: string) => {
    fetchData({ url: `api/inspectors/${id}`, method: 'get' });
  }, [fetchData]);

  const getActiveInspectors = useCallback(async () => {
    fetchData({ url: 'api/inspectors/active', method: 'get' });
  }, [fetchData]);

  const updateInspector = useCallback(async (id: string, { payload }: any) => {
    fetchData({ url: `api/inspectors/${id}`, method: 'post', payload });
  }, [fetchData]);

    const adminDashboard = useCallback(async () => {
    fetchData({ url: 'api/dashboard/adminDashboard', method: 'get' });
  }, [fetchData]);
 

  return {
    loading,
    apiError,
    data,

    // Dashboard
    dashboardTotalCollection,

    // Projects
    adminDashboard,
    createProject,
    getAllProjects,
    updateProject,
    getProjectsByInspectorId,

    // Inspectors
    createInspector,
    getAllInspectors,
    getInspectorById,
    getActiveInspectors,
    updateInspector,

  };
};
