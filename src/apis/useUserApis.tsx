import { useCallback } from 'react';
import { useApiRequest } from './useApiRequest';

export const useUserApis = () => {
  const { fetchData, loading, apiError, data } = useApiRequest();

  // ─── Dashboard ───────────────────────────────────────────
  const dashboardTotalCollection = useCallback(async ({ payload }: any) => {
    fetchData({ url: 'api/dashboard_total_collection', method: 'post', payload });
  }, [fetchData]);

  // ─── Auth (login lives in useAuthApis, kept here for reference) ──

  // ─── Projects ────────────────────────────────────────────
  const createProject = useCallback(async ({ payload }: any) => {
    fetchData({ url: 'api/projects/', method: 'post', payload });
  }, [fetchData]);

  const getAllProjects = useCallback(async () => {
    fetchData({ url: 'api/projects/', method: 'get' });
  }, [fetchData]);

  const getProjectsByInspectorId = useCallback(async (inspectorId: string) => {
    fetchData({ url: `api/projects/inspectors/${inspectorId}`, method: 'get' });
  }, [fetchData]);

  const updateProject = useCallback(async (projectId: string, { payload }: any) => {
    fetchData({ url: `api/projects/${projectId}`, method: 'post', payload });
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

  // ─── Issues ──────────────────────────────────────────────
  const createIssue = useCallback(async ({ payload }: any) => {
    fetchData({ url: 'api/issues/', method: 'post', payload });
  }, [fetchData]);

  const getIssuesByProjectId = useCallback(async (projectId: string) => {
    fetchData({ url: `api/issues/project/${projectId}/`, method: 'get' });
  }, [fetchData]);

  const getOpenIssuesByProjectId = useCallback(async (projectId: string) => {
    fetchData({ url: `api/issues/project/${projectId}`, method: 'get' });
  }, [fetchData]);

  const updateIssue = useCallback(async (issueId: string, { payload }: any) => {
    fetchData({ url: `api/issues/${issueId}`, method: 'post', payload });
  }, [fetchData]);

  const getIssueById = useCallback(async (issueId: string) => {
    fetchData({ url: `api/issues/issue/${issueId}`, method: 'get' });
  }, [fetchData]);

  // ─── Carpet Area ─────────────────────────────────────────
  const addCarpetArea = useCallback(async ({ payload }: any) => {
    fetchData({ url: 'api/carpet-areas/', method: 'post', payload });
  }, [fetchData]);

  const getCarpetAreaByProjectId = useCallback(async (projectId: string) => {
    fetchData({ url: `api/carpet-areas/project/${projectId}`, method: 'get' });
  }, [fetchData]);

  // ─── Dimensions ──────────────────────────────────────────
  const addDimensions = useCallback(async ({ payload }: any) => {
    fetchData({ url: 'api/dimentions/', method: 'post', payload });
  }, [fetchData]);

  const getDimensionsByProjectId = useCallback(async (projectId: string) => {
    fetchData({ url: `api/dimentions/project/${projectId}`, method: 'get' });
  }, [fetchData]);

  // ─── Materials ───────────────────────────────────────────
  const addMaterials = useCallback(async ({ payload }: any) => {
    fetchData({ url: 'api/materials/', method: 'post', payload });
  }, [fetchData]);

  const getMaterialsByProjectId = useCallback(async (projectId: string) => {
    fetchData({ url: `api/materials/project/${projectId}`, method: 'get' });
  }, [fetchData]);

  // ─── Testing (Slope / Water TDS / Electrical) ───────────
  const addSlope = useCallback(async ({ payload }: any) => {
    fetchData({ url: 'api/testing', method: 'post', payload });
  }, [fetchData]);

  const addWaterTds = useCallback(async ({ payload }: any) => {
    fetchData({ url: 'api/testing', method: 'post', payload });
  }, [fetchData]);

  const addElectrical = useCallback(async ({ payload }: any) => {
    fetchData({ url: 'api/testing', method: 'post', payload });
  }, [fetchData]);

  const getTestingByProjectId = useCallback(async (projectId: string) => {
    fetchData({ url: `api/testing/project/${projectId}`, method: 'get' });
  }, [fetchData]);

  // ─── Water TDS ───────────────────────────────────────────
  const createWater = useCallback(async ({ payload }: any) => {
    fetchData({ url: 'api/water', method: 'post', payload });
  }, [fetchData]);

  const updateWater = useCallback(async (id: string, { payload }: any) => {
    fetchData({ url: `api/water/${id}`, method: 'post', payload });
  }, [fetchData]);

  const getWaterByProjectId = useCallback(async (projectId: string) => {
    fetchData({ url: `api/water/project/${projectId}`, method: 'get' });
  }, [fetchData]);

  // ─── Custom Spaces ───────────────────────────────────────
  const getCustomSpaces = useCallback(async () => {
    fetchData({ url: 'api/quick-log-custom-spaces', method: 'get' });
  }, [fetchData]);

  const createCustomSpace = useCallback(async ({ payload }: any) => {
    fetchData({ url: 'api/quick-log-custom-spaces', method: 'post', payload });
  }, [fetchData]);

  // ─── Category Defects ────────────────────────────────────
  const getCategoryDefects = useCallback(async () => {
    fetchData({ url: 'api/category-defects', method: 'get' });
  }, [fetchData]);
    const createCategoryDefect = useCallback(async ({ payload }: any) => {
    fetchData({ url: 'api/category-defects', method: 'post', payload });
  }, [fetchData]);
  
  const inspectorDashAnalytics = useCallback(async (projectId: string) => {
    fetchData({ url: `api/dashboard/inspector/${projectId}`, method: 'get' });
  }, [fetchData]);

  const selectedProjectReportDownload = useCallback(async (projectId: string) => {
    fetchData({ url: `api/report/project/${projectId}`, method: 'get' });
  }, [fetchData]);

  return {
    loading,
    apiError,
    data,

    // Dashboard
    dashboardTotalCollection,

    // Projects
    createProject,
    getAllProjects,
    getProjectsByInspectorId,
    updateProject,

    // Inspectors
    createInspector,
    getAllInspectors,
    getInspectorById,
    getActiveInspectors,
    updateInspector,

    // Issues
    createIssue,
    getIssuesByProjectId,
    getOpenIssuesByProjectId,
    updateIssue,
    getIssueById,

    // Carpet Area
    addCarpetArea,
    getCarpetAreaByProjectId,

    // Dimensions
    addDimensions,
    getDimensionsByProjectId,

    // Materials
    addMaterials,
    getMaterialsByProjectId,

    // Testing (Slope / Water TDS / Electrical)
    addSlope,
    addWaterTds,
    addElectrical,
    getTestingByProjectId,

    // Water TDS
    createWater,
    updateWater,
    getWaterByProjectId,

    // Custom Spaces
    getCustomSpaces,
    createCustomSpace,

    // Category Defects
    getCategoryDefects,
    createCategoryDefect,

    inspectorDashAnalytics,
    selectedProjectReportDownload
  };
};
