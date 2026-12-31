import {Panel} from "./Interfaces";

export type GlobalState = {
    blockedAiGeneratedItemsSession: number;
    blockedSponsoredItemsSession: number;
    blockedAiGeneratedItemsTotal: number;
    blockedSponsoredItemsTotal: number;
    activePanel: Panel;
};

export type GlobalStateListener = (changes: Partial<GlobalState>) => void;

export interface IGlobalStore {
    state: GlobalState;
    load: () => Promise<void>;
    subscribe: (listener: GlobalStateListener) => () => void;
    update: (patch: Partial<GlobalState>) => Promise<void>;
};

export class GlobalStore implements IGlobalStore {
    readonly state: GlobalState = {
        blockedAiGeneratedItemsSession: 0,
        blockedSponsoredItemsSession: 0,
        blockedAiGeneratedItemsTotal: 0,
        blockedSponsoredItemsTotal: 0,
        activePanel: Panel.Main,
    };

    public scrollController = new AbortController();

    private loaded = false;
    private pendingChanges: Partial<GlobalState> = {};
    private loadPromise?: Promise<void>;
    private readonly listeners = new Set<GlobalStateListener>();

    load(): Promise<void> {
        if (this.loadPromise) return this.loadPromise;

        this.loadPromise = this.loadState();
        
        return this.loadPromise;
    }

    subscribe(listener: GlobalStateListener): () => void {
        this.listeners.add(listener);
        
        return () => this.listeners.delete(listener);
    }

    async update(patch: Partial<GlobalState>): Promise<void> {
        this.applyPatch(patch);
        await this.setState(patch);
    }

    private applyPatch(patch: Partial<GlobalState>): void {
        Object.assign(this.state, patch);
        this.listeners.forEach((listener) => listener(patch));
    }

    private async loadState(): Promise<void> {
        chrome.storage.onChanged.addListener((changes, area) => {
            // if (area !== "sync") return;

            const patch: Partial<GlobalState> = {};
            for (const [key, {newValue}] of Object.entries(changes)) {
                (patch as Record<string, unknown>)[key] = newValue;
            }

            if (!this.loaded) {
                Object.assign(this.pendingChanges, patch);
                return;
            }

            this.applyPatch(patch);
        });

        const storedState = await this.getState();
        Object.assign(this.state, storedState, this.pendingChanges);
        const initialPatch: Partial<GlobalState> = {...this.state};
        this.pendingChanges = {};
        this.loaded = true;
        this.listeners.forEach((listener) => listener(initialPatch));
    }

    public setState = async (patch: Partial<GlobalState>): Promise<void> => {
        if (!this.isContextValid()) {
            this.teardown();
            return;
        }

        try {
            await chrome.runtime.sendMessage({ type: "setGlobalState", patch });
        } catch (e) {
            if (String(e).includes("Extension context invalidated")) {
                this.teardown();
                return;
            }
            throw e;
        }
    }

    private isContextValid = () => {
        try {
            return !!chrome.runtime?.id;
        } catch {
            return false;
        }
    };

    public getState = async (): Promise<GlobalState> => {
        return await chrome.runtime.sendMessage({type: "getGlobalState"});
    }

    private teardown = () => {
        this.scrollController.abort()
    };

};

export const globalStore = new GlobalStore();
