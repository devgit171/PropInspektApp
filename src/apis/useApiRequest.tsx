import { useState, useEffect, useCallback, useMemo } from 'react';
import axios, { AxiosRequestConfig } from 'axios';
import { useUserDetails } from '../store/useUserDetails';
// import Config from 'react-native-config';
// import {pushToDiscord} from '../utils/pushToDiscord';
// import {formatDuration} from '../utils/formatTime';

// import {useSentryFunctions} from '../hooks/sentry/useSentryFunctions';

export const useApiRequest = () => {
  const { accessToken } = useUserDetails();

  const [loading, setLoading] = useState<boolean>(false);
  const [data, setData] = useState<any | null>(null);  
  const [apiError, setApiError] = useState<null | string>(null);

  // const {sendMessageToSentry} = useSentryFunctions();
  const source = useMemo(() => axios.CancelToken.source(), []);
  const axiosInstance = useMemo(
    () =>
      axios.create({
        baseURL: 'https://propinspekttech-backend.onrender.com',
      }),
    []
  );
  
  const fetchData = useCallback(
    async ({
      url = '',
      method = 'get',
      payload = null,
    }: { url?: string; method?: string; payload?: any } = {}) => {
      setLoading(true);
      setApiError(null);
      try {
        const config: AxiosRequestConfig = {
          url,
          method,
          cancelToken: source.token,
          headers: {
            ...(accessToken
              ? { Authorization: `Bearer ${accessToken}` }
              : {}),
            ...(payload instanceof FormData
              ? { 'Content-Type': 'multipart/form-data' }
              : {}),
          },
        };
        if (payload) {
          config.data = payload;
        }
        const { data: response } = await axiosInstance.request(config);
        setData(response);
        // sendMessageToSentry(`${method} - ${url}`);
        setLoading(false);
        // const endTime = Date.now();
        // const latency = endTime - startTime;
        // pushToDiscord({
        //   fieldName: 'API Request success',
        //   discordData: {
        //     url: config.url,
        //     timeTaken: formatDuration(latency),
        //     payload,
        //     response,
        //   },
        // });
      } catch (error: any) {
        setLoading(false);
        // const endTime = Date.now();
        // const latency = endTime - startTime;
// console.log("error?.message here",error?.message);

        if (error?.response?.status === 400) {
          setApiError(error?.response?.data?.error);
          return;
        }
        // // Note-chandu: Aug9, 2026 at 5:17 am
        // if (
        //   error?.response?.status === 401 ||
        //   error?.response?.status === 402 ||
        //   error?.response?.status === 403
        // ) {
        //   cancellingHandle();

        //   return;
        // }
        // if (
        //   error?.response?.status?.toString()?.startsWith("5") ||
        //   error?.message?.includes("Network Error")
        // ) {
        //   // @ts-ignore
        //   navigation.navigate('Protected',{screen:'ServerErrorUI'});
        //   return;
        // }
        if (axios.isCancel(error)) {
        } else {
          setApiError(`Error: ${error?.message}`);
        }
        return error;
      } finally {
        setLoading(false);
      }
    },
    [axiosInstance, accessToken, source.token],
  );

  useEffect(() => {
    return () => {
      source.cancel('Component unmounted');
    };
  }, [source]);

  return { loading, data, apiError, fetchData };
};
