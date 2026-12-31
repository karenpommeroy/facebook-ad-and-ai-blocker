import {createContext, PropsWithChildren, useContext, useEffect, useState} from "react";

import {GlobalState, globalStore} from "../shared/GlobalStore";

interface GlobalStoreContextValue {
    state: GlobalState;
    loaded: boolean;
    update: (patch: Partial<GlobalState>) => Promise<void>;
}

const GlobalStoreContext = createContext<GlobalStoreContextValue | null>(null);

export const GlobalStoreProvider = ({children}: PropsWithChildren) => {
    const [state, setState] = useState<GlobalState>({...globalStore.state});
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
        const unsubscribe = globalStore.subscribe((changes) => {
            setState((current) => ({...current, ...changes}));
            setLoaded(true);
        });

        void globalStore.load().then(() => setLoaded(true));

        return unsubscribe;
    }, []);

    const update = (patch: Partial<GlobalState>) => globalStore.update(patch);

    return (
        <GlobalStoreContext.Provider value={{state, loaded, update}}>
            {children}
        </GlobalStoreContext.Provider>
    );
};

export const useGlobalStore = (): GlobalStoreContextValue => {
    const store = useContext(GlobalStoreContext);
    
    if (!store) throw new Error("useGlobalStore must be used within GlobalStoreProvider");
    
    return store;
};
