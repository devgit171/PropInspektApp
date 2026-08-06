import { useState, useCallback } from 'react';
import axios from 'axios';
import { useUserDetails } from '../store/useUserDetails';

const BASE_URL = 'https://propinspekttech-backend.onrender.com';

export const useFormDataApis = () => {
  const { accessToken } = useUserDetails();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  const getAuthHeaders = () =>
    accessToken ? { Authorization: `Bearer ${accessToken}` } : {};

  const logFormData = (label: string, formData: any) => {
    try {
      if (typeof formData?.getParts === 'function') {
        const parts = formData.getParts();
        
      } else {
      }
    } catch (e) {
      console.log(`[FormData] ${label} log error ===>`, e);
    }
  };

  // ─── Slope ───────────────────────────────────────────────
  const createSlope = useCallback(
    async (formData: FormData) => {
      setLoading(true);
      setApiError(null);
      try {
        const headers = { ...getAuthHeaders(), 'Content-Type': 'multipart/form-data' };
        const { data: response } = await axios.post(`${BASE_URL}/api/slope/`, formData, { headers });
        setData(response);
        return response;
      } catch (error: any) {
        const msg = error?.response?.data?.error || error?.message;
        setApiError(msg);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [accessToken],
  );
  
  const updateSlope = useCallback(
    async (slopeId: string, formData: FormData) => {
      setLoading(true);
      setApiError(null);
      try {
        logFormData('updateSlope', formData);
        const headers = { ...getAuthHeaders(), 'Content-Type': 'multipart/form-data' };
        const { data: response } = await axios.post(
          `${BASE_URL}/api/slope/${slopeId}`,
          formData,
          { headers },
        );
        setData(response);
        return response;
      } catch (error: any) {
        const msg = error?.response?.data?.error || error?.message;
        setApiError(msg);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [accessToken],
  );

  const getSlopesByProjectId = useCallback(
    async (projectId: string) => {
      setLoading(true);
      setApiError(null);
      try {
        const { data: response } = await axios.get(
          `${BASE_URL}/api/slope/project/${projectId}`,
          { headers: getAuthHeaders() },
        );
        setData(response);
        return response;
      } catch (error: any) {
        const msg = error?.response?.data?.error || error?.message;
        setApiError(msg);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [accessToken],
  );

  // ─── Electrical ──────────────────────────────────────────
  const createElectrical = useCallback(
    async (formData: FormData) => {
      setLoading(true);
      setApiError(null);
      try {
        const headers = { ...getAuthHeaders(), 'Content-Type': 'multipart/form-data' };
        const { data: response } = await axios.post(`${BASE_URL}/api/electrical`, formData, { headers });
        
        setData(response);
        return response;
      } catch (error: any) {
        const msg = error?.response?.data?.error || error?.message;
        setApiError(msg);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [accessToken],
  );

  const updateElectrical = useCallback(
    async (electricalId: string, formData: FormData) => {
      setLoading(true);
      setApiError(null);
      try {
        logFormData('updateElectrical', formData);
        const headers = { ...getAuthHeaders(), 'Content-Type': 'multipart/form-data' };
        const { data: response } = await axios.post(
          `${BASE_URL}/api/electrical/${electricalId}`,
          formData,
          { headers },
        );
        setData(response);
        return response;
      } catch (error: any) {
        const msg = error?.response?.data?.error || error?.message;
        setApiError(msg);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [accessToken],
  );

  const getElectricalByProjectId = useCallback(
    async (projectId: string) => {
      setLoading(true);
      setApiError(null);
      try {
        const { data: response } = await axios.get(
          `${BASE_URL}/api/electrical/project/${projectId}`,
          { headers: getAuthHeaders() },
        );
        setData(response);
        return response;
      } catch (error: any) {
        const msg = error?.response?.data?.error || error?.message;
        setApiError(msg);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [accessToken],
  );

  // ─── Water TDS ───────────────────────────────────────────
  const createWater = useCallback(
    async (formData: FormData) => {
      setLoading(true);
      setApiError(null);
      try {
        logFormData('createWater', formData);
        const headers = { ...getAuthHeaders(), 'Content-Type': 'multipart/form-data' };
        const { data: response } = await axios.post(`${BASE_URL}/api/water`, formData, { headers });
        setData(response);
        return response;
      } catch (error: any) {
        const msg = error?.response?.data?.error || error?.message;
        setApiError(msg);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [accessToken],
  );

  const updateWater = useCallback(
    async (waterId: string, formData: FormData) => {
      setLoading(true);
      setApiError(null);
      try {
        logFormData('updateWater', formData);
        const headers = { ...getAuthHeaders(), 'Content-Type': 'multipart/form-data' };
        const { data: response } = await axios.post(
          `${BASE_URL}/api/water/${waterId}`,
          formData,
          { headers },
        );
        setData(response);
        return response;
      } catch (error: any) {
        const msg = error?.response?.data?.error || error?.message;
        setApiError(msg);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [accessToken],
  );

  const getWaterByProjectId = useCallback(
    async (projectId: string) => {
      setLoading(true);
      setApiError(null);
      try {
        const { data: response } = await axios.get(
          `${BASE_URL}/api/water/project/${projectId}`,
          { headers: getAuthHeaders() },
        );
        setData(response);
        return response;
      } catch (error: any) {
        const msg = error?.response?.data?.error || error?.message;
        setApiError(msg);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [accessToken],
  );

  // ─── Issues ──────────────────────────────────────────────
  const createIssue = useCallback(
    async (formData: FormData) => {
      setLoading(true);
      setApiError(null);
      try {
        logFormData('createIssue', formData);
        const headers = { ...getAuthHeaders(), 'Content-Type': 'multipart/form-data' };
        const { data: response } = await axios.post(`${BASE_URL}/api/issues/`, formData, { headers });
        setData(response);
        return response;
      } catch (error: any) {
        const msg = error?.response?.data?.error || error?.message;
        setApiError(msg);``
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [accessToken],
  );

  const updateIssue = useCallback(
    async (issueId: string, payload: FormData | Record<string, any>) => {
      setLoading(true);
      setApiError(null);
      try {
        const isFormData = typeof FormData !== 'undefined' && payload instanceof FormData;
        if (isFormData) {
          logFormData('updateIssue', payload);
        } else {
        }
        const headers = {
          ...getAuthHeaders(),
          'Content-Type': isFormData ? 'multipart/form-data' : 'application/json',
        };
        const { data: response } = await axios.post(
          `${BASE_URL}/api/issues/${issueId}`,
          payload,
          { headers },
        );
        setData(response);
        return response;
      } catch (error: any) {
        const msg = error?.response?.data?.error || error?.message;
        setApiError(msg);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [accessToken],
  );

  return {
    loading,
    data,
    apiError,
    // Issues
    createIssue,
    updateIssue,
    // Slope
    createSlope,
    updateSlope,
    getSlopesByProjectId,
    // Electrical
    createElectrical,
    updateElectrical,
    getElectricalByProjectId,
    // Water TDS
    createWater,
    updateWater,
    getWaterByProjectId,
  };
};