import { createMMKV } from 'react-native-mmkv'

export const storage = createMMKV({ id: 'app-storage' })

export const mmkvStorage = {
  getItem: (name: string): string | null => {
    const value = storage.getString(name)
    return value ?? null
  },
  setItem: (name: string, value: string): void => {
    storage.set(name, value)
  },
  removeItem: (name: string): void => {
    storage.delete(name)
  },
}
