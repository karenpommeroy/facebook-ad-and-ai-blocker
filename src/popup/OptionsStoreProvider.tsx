import {createContext, PropsWithChildren, useContext, useEffect, useState} from "react";

import {Options} from "../shared/Options";
import {optionsStore} from "../shared/OptionsStore";

interface OptionsStoreContextValue {
    options: Options;
    loaded: boolean;
    update: (patch: Partial<Options>) => Promise<void>;
}

const OptionsStoreContext = createContext<OptionsStoreContextValue | null>(null);

export const OptionsStoreProvider = ({children}: PropsWithChildren) => {
    const [options, setOptions] = useState<Options>({...optionsStore.options});
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
        const unsubscribe = optionsStore.subscribe((changes) => {
            setOptions((current) => ({...current, ...changes}));
            setLoaded(true);
        });

        void optionsStore.load().then(() => setLoaded(true));

        return unsubscribe;
    }, []);

    const update = (patch: Partial<Options>) => optionsStore.update(patch);

    return (
        <OptionsStoreContext.Provider value={{options, loaded, update}}>
            {children}
        </OptionsStoreContext.Provider>
    );
};

export const useOptionsStore = (): OptionsStoreContextValue => {
    const store = useContext(OptionsStoreContext);
    if (!store) throw new Error("useOptionsStore must be used within OptionsStoreProvider");
    return store;
};
