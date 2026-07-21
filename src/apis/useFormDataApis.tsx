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

  return {
    loading,
    data,
    apiError,
    // Slope
    createSlope,
    getSlopesByProjectId,
    // Electrical
    createElectrical,
    getElectricalByProjectId,
  };
};