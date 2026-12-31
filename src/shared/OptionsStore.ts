import {defaultOptions, getOptions, Options, setOptions} from "./Options";

export type OptionsListener = (changes: Partial<Options>) => void;

export interface IOptionsStore {
    options: Options;
    load: () => Promise<void>;
    subscribe: (listener: OptionsListener) => () => void;
    update: (patch: Partial<Options>) => Promise<void>;
};

export class OptionsStore implements IOptionsStore {
    readonly options: Options = {...defaultOptions};

    private loaded = false;
    private pendingChanges: Partial<Options> = {};
    private loadPromise?: Promise<void>;
    private readonly listeners = new Set<OptionsListener>();

    load(): Promise<void> {
        if (this.loadPromise) return this.loadPromise;

        this.loadPromise = this.loadOptions();
        return this.loadPromise;
    }

    subscribe(listener: OptionsListener): () => void {
        this.listeners.add(listener);
        return () => this.listeners.delete(listener);
    }

    async update(patch: Partial<Options>): Promise<void> {
        this.applyPatch(patch);
        await setOptions(patch);
    }

    private applyPatch(patch: Partial<Options>): void {
        Object.assign(this.options, patch);
        this.listeners.forEach((listener) => listener(patch));
    }

    private async loadOptions(): Promise<void> {
        chrome.storage.onChanged.addListener((changes, area) => {
            if (area !== "sync") return;

            const patch: Partial<Options> = {};
            for (const [key, {newValue}] of Object.entries(changes)) {
                (patch as Record<string, unknown>)[key] = newValue;
            }

            if (!this.loaded) {
                Object.assign(this.pendingChanges, patch);
                return;
            }

            this.applyPatch(patch);
        });

        const storedOptions = await getOptions();
        Object.assign(this.options, storedOptions, this.pendingChanges);
        const initialPatch: Partial<Options> = {...this.options};
        this.pendingChanges = {};
        this.loaded = true;
        this.listeners.forEach((listener) => listener(initialPatch));
    }
};

export const optionsStore = new OptionsStore();
