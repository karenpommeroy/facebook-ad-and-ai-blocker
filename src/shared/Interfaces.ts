export interface ChainResult {
    label: Element;
    container: Element;
    chain: Element[];
    last: Element;
};

export interface MultiDebounceHandle<A extends unknown[]> {
    (...args: A): void;
    cancel: () => void;
};

export interface ThrottleOptions {
    leading?: boolean;
    trailing?: boolean;
};

export interface ThrottledHandle<T extends unknown[]> {
    (...args: T): void;
    cancel: () => void;
    flush: () => void;
};

export enum ItemType {
    Ad = "ad",
    Ai = "ai"
};

export enum Panel {
    Main = "main",
    Settings = "settings"
};
