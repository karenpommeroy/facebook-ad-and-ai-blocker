



import {isEmpty, join, map, split, throttle, trim} from "lodash-es";
import {ChangeEvent, useMemo} from "react";

import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import {
    Box, Button, Checkbox, Divider, FormControlLabel, FormGroup, Slider, Stack, Switch, TextField,
    Typography
} from "@mui/material";

import {Panel} from "../shared/Interfaces";
import {useGlobalStore} from "./GlobalStoreProvider";
import {useOptionsStore} from "./OptionsStoreProvider";
import Styles from "./Settings.styl";

export const Settings = () => {
    const optionsStore = useOptionsStore();
    const globalStore = useGlobalStore();
    const {options, loaded, update} = optionsStore;
    const optionsUpdateDelay = 250;

    if (!loaded) return null;
    if (!globalStore.loaded) return null;

    const throttledUpdate = useMemo(() => {
        return throttle(optionsStore.update, optionsUpdateDelay, {leading: true, trailing: true});
    }, []);

    const onCustomAdLabelsChange = (ev: ChangeEvent<HTMLInputElement>) => {
        const text = ev.currentTarget.value;
        const customAdLabels = !isEmpty(text) ? map(split(text, ","), trim) : [];
        
        throttledUpdate({customAdLabels});
    };

    const onCustomAiLabelsChange = (ev: ChangeEvent<HTMLInputElement>) => {
        const text = ev.currentTarget.value;
        const customAiLabels = !isEmpty(text) ? map(split(text, ","), trim) : [];
        
        throttledUpdate({customAiLabels});
    };
    
    const onBackClick = () => {
        globalStore.update({activePanel: Panel.Main})
    };

    return (
        <FormGroup className={Styles.settings}>
            <Box className={Styles.group}>
                <FormControlLabel
                    disabled={!options.enabled}
                    control={
                        <Switch
                            className={Styles.hideSwitch}
                            checked={options.hideSponsored}
                            onChange={e => update({hideSponsored: e.target.checked})}
                        />
                    }
                    label={<Typography className={Styles.label} variant="body2" gutterBottom>{chrome.i18n.getMessage("hideSponsoredPosts")}</Typography>}
                />
                <FormControlLabel
                    disabled={!options.enabled}
                    control={
                        <Switch
                            className={Styles.hideSwitch}
                            checked={options.hideAiContent}
                            onChange={e => update({hideAiContent: e.target.checked})}
                        />
                    }
                    label={<Typography className={Styles.label} variant="body2" gutterBottom>{chrome.i18n.getMessage("hideAiGeneratedPosts")}</Typography>}
                />
                <Box>
                    <Typography className={Styles.label} variant="body2" gutterBottom>{chrome.i18n.getMessage("scrollThrottle")}:</Typography>
                    <Slider
                        className={Styles.scrollThrottleSlider}
                        defaultValue={options.scrollThrottle}
                        valueLabelDisplay="auto"
                        valueLabelFormat={(v) => `${v}px`}
                        step={50}
                        min={50}
                        max={500}
                        marks={[{value: 50, label: "50px"}, {value: 500, label: "500px"}]}
                        onChange={(event: Event, newValue: number) => update({scrollThrottle: newValue})}
                        disabled={!options.enabled}
                    />
                </Box>
            </Box>
            <Divider sx={{my: 1}} />
            <Typography color="primary" component="legend" className={Styles.header} variant="body1" gutterBottom>{chrome.i18n.getMessage("enableInSections")}:</Typography>
            <FormGroup className={Styles.enableSections}>
                <FormControlLabel
                    disabled={!options.enabled}
                    control={
                        <Checkbox
                            size="small"
                            checked={options.enableInNewsFeed}
                            onChange={e => update({enableInNewsFeed: e.target.checked})}
                        />
                    }
                    label={<Typography className={Styles.label} variant="body2" gutterBottom>{chrome.i18n.getMessage("newsFeed")}</Typography>}
                />
                <FormControlLabel
                    disabled={!options.enabled}
                    control={
                        <Checkbox
                            size="small"
                            checked={options.enableInSearch}
                            onChange={e => update({enableInSearch: e.target.checked})}
                        />
                    }
                    label={<Typography className={Styles.label} variant="body2" gutterBottom>{chrome.i18n.getMessage("search")}</Typography>}
                />
                <FormControlLabel
                    disabled={!options.enabled}
                    control={
                        <Checkbox
                            size="small"
                            checked={options.enableInGroups}
                            onChange={e => update({enableInGroups: e.target.checked})}
                        />
                    }
                    label={<Typography className={Styles.label} variant="body2" gutterBottom>{chrome.i18n.getMessage("groups")}</Typography>}
                />
                <FormControlLabel
                    disabled={!options.enabled}
                    control={
                        <Checkbox
                            size="small"
                            checked={options.enableInReels}
                            onChange={e => update({enableInReels: e.target.checked})}
                        />
                    }
                    label={<Typography className={Styles.label} variant="body2" gutterBottom>{chrome.i18n.getMessage("reels")}</Typography>}
                />
            </FormGroup>
            <Divider sx={{my: 1}} />
            <Typography color="primary" component="legend" className={Styles.header} variant="body1" gutterBottom>{chrome.i18n.getMessage("customLabels")}:</Typography>
            <Stack className={Styles.customLabels} direction="column" spacing={1}>
                <TextField label={chrome.i18n.getMessage("adLabels")} size="small" onChange={onCustomAdLabelsChange} value={join(options.customAdLabels, ", ")} />
                <TextField label={chrome.i18n.getMessage("aiLabels")} size="small" onChange={onCustomAiLabelsChange} value={join(options.customAiLabels, ", ")} />
            </Stack>
            <Button className={Styles.button} variant="contained" color="primary" startIcon={<ArrowBackIcon/>} onClick={onBackClick}>{chrome.i18n.getMessage("back")}</Button>
        </FormGroup>
    );
};
