import {useState, useEffect, useCallback} from 'react';
import axios, {AxiosRequestConfig} from 'axios';

export const useAuthApiRequest = () => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [apiError, setApiError] = useState<null | string>(null);

  const source = axios.CancelToken.source();
const baseUrl='https://propinspekttech-backend.onrender.com'
  const axiosInstance = axios.create({
    baseURL: baseUrl,
  });

  const fetchData = useCallback(
    async ({url = '', method = 'get', payload = null}) => {
      setLoading(true);
      setApiError(null);
      try {
        const config: AxiosRequestConfig = {
          url,
          method,
          cancelToken: source.token,
        };

        if (payload) {
          config.data = payload;
        }
        const {data: response} = await axiosInstance.request(config);
        setData(response);
        setLoading(false);
      } catch (error: any) {
        setLoading(false);

        if (axios.isCancel(error)) {
        } else {
          setApiError(`Error: ${error?.message}`);
        }
        return error;
      } finally {
        setLoading(false);
      }
    },
    [axiosInstance],
  );

  useEffect(() => {
    return () => {
      source.cancel('useAuthApiRequest Component unmounted');
    };
  }, []);

  return {loading, data, apiError, fetchData};
};
