export interface Options {
    enabled: boolean;
    hideSponsored: boolean;
    hideAiContent: boolean;
    scrollThrottle: number;
    enableInNewsFeed: boolean;
    enableInSearch: boolean;
    enableInGroups: boolean;
    enableInReels: boolean;
    customAdLabels: string[];
    customAiLabels: string[];
};

export const defaultOptions: Options = {
    enabled: true,
    hideSponsored: true,
    hideAiContent: true,
    scrollThrottle: 200,
    enableInNewsFeed: true,
    enableInSearch: true,
    enableInGroups: true,
    enableInReels: true,
    customAdLabels: [],
    customAiLabels: [],
};

export const getOptions = async (): Promise<Options> => {
    return await chrome.storage.sync.get(defaultOptions);
};

export const setOptions = async (patch: Partial<Options>): Promise<void> => {
    await chrome.storage.sync.set(patch)
};
