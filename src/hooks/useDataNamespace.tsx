import { createContext, useContext } from 'react'
import type { DataNS } from '../lib/storage'

const DataNamespaceContext = createContext<DataNS>('user')

export const useDataNamespace = () => useContext(DataNamespaceContext)

export function DemoDataProvider({ children }: { children: React.ReactNode }) {
  return (
    <DataNamespaceContext.Provider value="demo">
      {children}
    </DataNamespaceContext.Provider>
  )
}
