import {filter, forEach, sortBy} from "lodash-es";

import {ChainResult, MultiDebounceHandle, ThrottledHandle, ThrottleOptions} from "./Interfaces";

export const throttle = <T extends unknown[]>(
    fn: (...args: T) => void,
    ms: number,
    { leading = true, trailing = true }: ThrottleOptions = {},
): ThrottledHandle<T> => {
    let last = 0;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let pendingArgs: T | null = null;

    const invoke = (args: T) => {
        last = Date.now();
        fn(...args);
    };

    const clearTimer = () => {
        if (timer !== null) {
            clearTimeout(timer);
            timer = null;
        }
    };

    const onTrailing = () => {
        timer = null;
        if (trailing && pendingArgs) {
            const args = pendingArgs;
            pendingArgs = null;
            invoke(args);
        } else {
            pendingArgs = null;
            last = leading ? last : 0;
        }
    };

    const throttled = (...args: T) => {
        const now = Date.now();

        if (last === 0 && !leading) {
            last = now;
        }

        const remaining = ms - (now - last);

        if (remaining <= 0 || remaining > ms) {
            clearTimer();
            pendingArgs = null;
            invoke(args);
        } else if (trailing) {
            pendingArgs = args;
            if (timer === null) {
                timer = setTimeout(onTrailing, remaining);
            }
        }
    };

    throttled.cancel = () => {
        clearTimer();
        pendingArgs = null;
        last = 0;
    };

    throttled.flush = () => {
        if (pendingArgs) {
            clearTimer();
            const args = pendingArgs;
            pendingArgs = null;
            invoke(args);
        }
    };

    return throttled;
};

export const scrollThrottle = <T extends (...args: any[]) => void>(fn: T, yOffset: number) => {
    let last = 0;

    return (...args: Parameters<T>) => {
        const current = window.scrollY;
        if (Math.abs(current - last) >= yOffset) {
            last = current;
            fn(...args);
        }
    };
};

export const findByXPath = (xpath: string, root: Node = document): HTMLElement | null => {
    const result = document.evaluate(xpath, root, null, XPathResult.FIRST_ORDERED_NODE_TYPE, null);

    return result.singleNodeValue as HTMLElement | null;
};

export const findAllByXPath = (xpath: string, root: Node = document): HTMLElement[] => {
    const snapshot = document.evaluate(xpath, root, null, XPathResult.ORDERED_NODE_SNAPSHOT_TYPE, null);
    const elements: HTMLElement[] = [];

    for (let i = 0; i < snapshot.snapshotLength; i++) {
        elements.push(snapshot.snapshotItem(i) as HTMLElement);
    }

    return elements;
};

export const getUseTarget = (use: Element): string | null => {
    return use.getAttribute('xlink:href') ?? use.getAttribute('href');
};

export const getLanguage = () => {
    return document.documentElement.lang;
};

export const findChain = (label: HTMLElement, containerXPath: string): ChainResult | null => {
    if (!label.id) return null;

    const container = label.closest(containerXPath);

    if (!container) return null;

    const referencedBy = new Map<string, SVGSVGElement>();

    for (const use of container.querySelectorAll("use")) {
        const target = getUseTarget(use);
        const svg = use.closest("svg");

        if (target?.startsWith("#") && svg) {
            referencedBy.set(target.slice(1), svg);
        }
    }

    const chain: Element[] = [label];
    const visited = new Set<string>([label.id]);
    let currentId = label.id;
    let isChainValid = false;

    while (true) {
        const svg = referencedBy.get(currentId);

        if (!svg || !svg.id || visited.has(svg.id)) {// || (svg.textContent && svg.textContent.trim() === "Sponsorowane")) {
            if (svg && svg.textContent.trim() === "Sponsorowane") {
                isChainValid = true;
            }
            break;
        }

        chain.push(svg);
        visited.add(svg.id);
        currentId = svg.id;
    }

    return isChainValid ? {label, container, chain, last: chain[chain.length - 1]} : null;
};

export const findAllChains = (root: Node = document, labelXPath: string, containerXPath: string): ChainResult[] => {
    const labels = findAllByXPath(labelXPath, root);
    const results: ChainResult[] = [];

    for (const label of labels) {
        const result = findChain(label, containerXPath);

        if (result) {
            results.push(result);
        }
    }

    return results;
};

export const getAllElementstOutsideParentBounds = (parent: Element): Element[] => {
    const p = parent.getBoundingClientRect();
    return filter([...parent.querySelectorAll("*")], (el) => {
        const r = el.getBoundingClientRect();

        return r.left < p.left || r.top < p.top || r.right > p.right || r.bottom > p.bottom;
    });
};

export const sortChildrenByCssOrder = (parent: HTMLElement) => {
    const sorted = sortBy(Array.from(parent.children) as HTMLElement[], (el) => parseInt(getComputedStyle(el).order, 10) || 0);
    const fragment = document.createDocumentFragment();

    forEach(sorted, (el) => fragment.appendChild(el));
    parent.appendChild(fragment);
};

export const sanitizeString = (str: string) => str.normalize("NFC").replace(/[\u034F\p{Cf}]/gu, "").trim();

export const wait = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

export const waitForXPath = async <T extends Node = HTMLElement>(xpath: string, context: Node = document, timeout = 10000, signal?: AbortSignal): Promise<T | null> => {
    return new Promise((resolve) => {
        const find = (): T | null => document.evaluate(xpath, context, null, XPathResult.FIRST_ORDERED_NODE_TYPE, null).singleNodeValue as T | null;

        const existing = find();

        if (existing) return resolve(existing);
        if (signal?.aborted) return resolve(null);

        const observer = new MutationObserver(() => {
            const el = find();
            if (el) {
                cleanup();
                resolve(el);
            }
        });
        const timer = window.setTimeout(() => {
            cleanup();
            resolve(null);
        }, timeout);
        const onAbort = () => {
            cleanup();
            resolve(null);
        };
        const cleanup = () => {
            observer.disconnect();
            clearTimeout(timer);
            signal?.removeEventListener("abort", onAbort);
        };

        signal?.addEventListener("abort", onAbort);
        observer.observe(context === document ? document.documentElement : context, {childList: true, subtree: true});
    });
};

export const multiDebounce = <A extends unknown[]>(
    fn: (...args: A) => void,
    delays: number[] = [500, 1000, 3000]
): MultiDebounceHandle<A> => {
    let timers: number[] = [];

    const cancel = () => {
        timers.forEach(clearTimeout);
        timers = [];
    };

    const debounced = (...args: A) => {
        cancel();
        timers = delays.map((delay) => window.setTimeout(() => fn(...args), delay));
    };

    debounced.cancel = cancel;

    return debounced;
};

export const isVisible = (el: HTMLElement | null | undefined): el is HTMLElement => {
    return !!el && el.style.display !== "none" && el.style.visibility !== "hidden" && el.style.visibility !== "collapsed";
};
