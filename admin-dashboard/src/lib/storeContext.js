import { createContext, useContext } from 'react';

export const StoreContext = createContext(null);

// Any component can call useStore() to read data or change it.
export const useStore = () => useContext(StoreContext);
