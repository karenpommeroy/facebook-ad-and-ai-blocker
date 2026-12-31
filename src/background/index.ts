import {GlobalState} from "../shared/GlobalStore";
import {getOptions} from "../shared/Options";

const setActionIcon = async (enabled: boolean) => {
	await chrome.action.setIcon({
		path: enabled ? "assets/icon_enabled.png" : "assets/icon_disabled.png",
	});
};

const refreshActionIcon = async () => {
	const {enabled} = await getOptions();
	await setActionIcon(enabled);
};

chrome.runtime.onInstalled.addListener(() => {
	void refreshActionIcon();
});

chrome.runtime.onStartup.addListener(() => {
	void refreshActionIcon();
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
	if(sender.id !== chrome.runtime.id) {
        return false;
    }

    if (message?.type === "getGlobalState") {
		void Promise.all([
			chrome.storage.sync.get({
				blockedAiGeneratedItemsTotal: 0,
				blockedSponsoredItemsTotal: 0,
			}),
			chrome.storage.session.get({
				blockedAiGeneratedItemsSession: 0,
				blockedSponsoredItemsSession: 0,
			}),
		]).then(([syncState, sessionState]) => {
			sendResponse({...syncState, ...sessionState} as GlobalState);
		});

		return true;
	}

	if (message?.type === "setGlobalState") {
		const patch = message.patch as Partial<GlobalState>;
		const sessionPatch: Partial<GlobalState> = {};
		const syncPatch: Partial<GlobalState> = {};

		if (patch.blockedAiGeneratedItemsSession !== undefined) {
			sessionPatch.blockedAiGeneratedItemsSession = patch.blockedAiGeneratedItemsSession;
		}
		if (patch.blockedSponsoredItemsSession !== undefined) {
			sessionPatch.blockedSponsoredItemsSession = patch.blockedSponsoredItemsSession;
		}
		if (patch.blockedAiGeneratedItemsTotal !== undefined) {
			syncPatch.blockedAiGeneratedItemsTotal = patch.blockedAiGeneratedItemsTotal;
		}
		if (patch.blockedSponsoredItemsTotal !== undefined) {
			syncPatch.blockedSponsoredItemsTotal = patch.blockedSponsoredItemsTotal;
		}

		void Promise.all([
			Object.keys(sessionPatch).length ? chrome.storage.session.set(sessionPatch) : Promise.resolve(),
			Object.keys(syncPatch).length ? chrome.storage.sync.set(syncPatch) : Promise.resolve(),
		]).then(() => {
			sendResponse({ok: true});
		});

		return true;
	}

	return false;
});

chrome.storage.onChanged.addListener((changes, area) => {
	if (area !== "sync" || !changes.enabled) return;

	const enabled = changes.enabled.newValue;
	if (typeof enabled === "boolean") void setActionIcon(enabled);
});
