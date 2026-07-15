
import {useCallback} from 'react';
import {useAuthApiRequest} from './useAuthApiRequest';

export const useAuthApis = () => {
  const {fetchData, loading, apiError, data} = useAuthApiRequest();

  const login = useCallback(async ({payload}: any) => {
    const url = 'api/login';

    fetchData({url, method: 'post', payload});
  }, []);


  
  return {
    loading,
    apiError,
    data,
    login
  };
};
