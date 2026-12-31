



import SettingsIcon from "@mui/icons-material/Settings";
import {Button, FormGroup, Stack, Typography} from "@mui/material";

import {Panel} from "../shared/Interfaces";
import {useGlobalStore} from "./GlobalStoreProvider";
import Styles from "./Main.styl";

export const Main = () => {
    const {loaded, state, update} = useGlobalStore();

    if (!loaded) return null;

    const onSettingsClick = () => {
        update({activePanel: Panel.Settings})
    };

    return (
        <FormGroup className={Styles.main}>
            <Stack direction="column" spacing={1}>
                <Stack direction="column" spacing={0}>
                    <Typography color="primary" className={Styles.header} variant="body1" gutterBottom>{chrome.i18n.getMessage("currentSessionBlocked")}:</Typography>
                    <Stack className={Styles.infoRow} direction="row" spacing={1}>
                        <Typography className={Styles.label} variant="body2" gutterBottom>{chrome.i18n.getMessage("aiGeneratedItems")}:</Typography>
                        <Typography className={Styles.count} variant="body2" color="error" gutterBottom>{state.blockedAiGeneratedItemsSession}</Typography>
                    </Stack>
                    <Stack className={Styles.infoRow} direction="row" spacing={1}>
                        <Typography className={Styles.label} variant="body2" gutterBottom>{chrome.i18n.getMessage("sponsoredItems")}:</Typography>
                        <Typography className={Styles.count} variant="body2" color="error" gutterBottom>{state.blockedSponsoredItemsSession}</Typography>
                    </Stack>
                </Stack>
                <Stack direction="column" spacing={0}>
                    <Typography color="primary" className={Styles.header} variant="body1" gutterBottom>{chrome.i18n.getMessage("totalBlocked")}:</Typography>
                    <Stack className={Styles.infoRow} direction="row" spacing={1}>
                        <Typography className={Styles.label} variant="body2" gutterBottom>{chrome.i18n.getMessage("aiGeneratedItems")}:</Typography>
                        <Typography className={Styles.count} variant="body2" color="error" gutterBottom>{state.blockedAiGeneratedItemsTotal}</Typography>
                    </Stack>
                    <Stack className={Styles.infoRow} direction="row" spacing={1}>
                        <Typography className={Styles.label} variant="body2" gutterBottom>{chrome.i18n.getMessage("sponsoredItems")}:</Typography>
                        <Typography className={Styles.count} variant="body2" color="error" gutterBottom>{state.blockedSponsoredItemsTotal}</Typography>
                    </Stack>
                </Stack>
            </Stack>
            <Button className={Styles.button} variant="contained" color="primary" startIcon={<SettingsIcon/>} onClick={onSettingsClick}>{chrome.i18n.getMessage("settings")}</Button>
        </FormGroup>
    );
};
