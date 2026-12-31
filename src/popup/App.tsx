import {useMemo} from "react";

import {createTheme, CssBaseline, ThemeProvider, useMediaQuery} from "@mui/material";

import {GlobalStoreProvider} from "./GlobalStoreProvider";
import {OptionsStoreProvider} from "./OptionsStoreProvider";
import {Popup} from "./Popup";

export default function App() {
    const prefersDarkMode = useMediaQuery("(prefers-color-scheme: dark)");
    const theme = useMemo(
        () => createTheme({palette: {mode: prefersDarkMode ? "dark" : "light"}}),
        [prefersDarkMode]
    );
    
    return (
        <GlobalStoreProvider>
            <OptionsStoreProvider>
                <ThemeProvider theme={theme}>
                    <CssBaseline />
                    <Popup />
                </ThemeProvider>
            </OptionsStoreProvider>
        </GlobalStoreProvider>
    );
};
