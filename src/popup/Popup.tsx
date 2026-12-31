



import {Box, Divider, Stack, Switch, Typography} from "@mui/material";

import {Panel} from "../shared/Interfaces";
import {useGlobalStore} from "./GlobalStoreProvider";
import {Main} from "./Main";
import {useOptionsStore} from "./OptionsStoreProvider";
import Styles from "./Popup.styl";
import {Settings} from "./Settings";

export const Popup = () => {
    const optionsStore = useOptionsStore();
    const globalStore = useGlobalStore();
    const state = globalStore.state;
    const {options, loaded, update} = optionsStore;

    if (!loaded) return null;
    if (!globalStore.loaded) return null;

    const renderPanel = () => {
        switch (state.activePanel) {
            case Panel.Main:
                return <Main />;
            case Panel.Settings:
                return <Settings />;
            default:
                return <Main />;
        }
    };

    return (
         <Box className={Styles.popup} sx={{px: 2, py: 1}}>
            <Stack direction="row" className={Styles.appHeader}>
                <Typography className={Styles.appName} color="primary" variant="h6" gutterBottom>
                    {chrome.i18n.getMessage("appName")}
                </Typography>
                <Switch
                    className={Styles.enableSwitch}
                    checked={options.enabled}
                    onChange={e => update({enabled: e.target.checked})}
                />
            </Stack>
            <Divider sx={{my: 1}} />
            {renderPanel()}
        </Box>
    );
};
