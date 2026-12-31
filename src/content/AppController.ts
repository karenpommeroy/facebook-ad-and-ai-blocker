import {filter, includes, isEmpty, pull} from "lodash-es";

import {getLabels} from "../shared/DefaultLabels";
import {globalStore, GlobalStore} from "../shared/GlobalStore";
import {ItemType, MultiDebounceHandle, ThrottledHandle} from "../shared/Interfaces";
import {Options} from "../shared/Options";
import {optionsStore, OptionsStore} from "../shared/OptionsStore";
import {
    aiLinkLocaleSensitiveXPath, aiLinkXPath, articleSelector, feedXPath, getAiReelXPath,
    getSponsoredReelXPath, getSponsoredXPath, newsLocaleSensitiveXPath, newsXPath,
    obfuscationContainerSelector, SelectorType, sponsoredLinkContainerXPath,
    sponsoredPanelLocaleSensitiveXPath, sponsoredPanelXPath, sponsoredSvgLocaleSensitiveXPath,
    sponsoredSvgXPath
} from "../shared/Selectors";
import {
    findAllByXPath, findAllChains, findByXPath, getAllElementstOutsideParentBounds, isVisible,
    multiDebounce, sanitizeString, scrollThrottle, sortChildrenByCssOrder, throttle
} from "../shared/Utils";

export class AppController {
    private optionsStore: OptionsStore;
    private globalStore: GlobalStore;
    private options: Options;
    private updateScroll: (() => void) | undefined;
    private debouncedUpdatePage: MultiDebounceHandle<any>;
    private throttledUpdatePage: ThrottledHandle<any>;
    private hiddenElements: {
        [ItemType.Ad]: HTMLElement[];
        [ItemType.Ai]: HTMLElement[];
    };

    constructor() {
        this.hiddenElements = {ad: [], ai: []};
        this.optionsStore = optionsStore;
        this.globalStore = globalStore;
        this.options = this.optionsStore.options;
        this.debouncedUpdatePage = multiDebounce(this.updatePage);
        this.throttledUpdatePage = throttle(this.updatePage, 200, {leading: true});
        this.init();
    }

    private init = async () => {
        await this.initOptionsStore();
        await this.initGlobalStore();
    };

    private initOptionsStore = async () => {
         this.optionsStore.subscribe((changes) => {
            if ("scrollThrottle" in changes && this.updateScroll) {
                window.removeEventListener("scroll", this.updateScroll);
                this.updateScroll = scrollThrottle(this.onScroll, this.options.scrollThrottle);
                window.addEventListener("scroll", this.updateScroll, {signal: this.globalStore.scrollController.signal, passive: true});
            }

            if ("enabled" in changes) {
                this.updateListeners(this.options.enabled);
            }

            if (this.options.enabled) {
                // this.debouncedUpdatePage();
                this.throttledUpdatePage();
            }
        });

        await this.optionsStore.load();

        this.updateListeners(this.options.enabled);
        
        if (this.options.enabled) {
            // this.debouncedUpdatePage();
            this.throttledUpdatePage();
        }
    };

    private initGlobalStore = async () => {
        await this.globalStore.load();
    };

    private onScroll = async () => {
        this.updatePage();
    };

    private updatePage = () => {
        if (!this.options.enabled) return;

        if (!this.shouldEnableOnCurrentPage()) {
            const adItems = filter(this.hiddenElements[ItemType.Ad], (el) => el.ownerDocument.location.pathname === location.pathname);
            const aiItems = filter(this.hiddenElements[ItemType.Ai], (el) => el.ownerDocument.location.pathname === location.pathname);
            
            for (const item of adItems) {
                this.show(item, ItemType.Ad);
            }

            for (const item of aiItems) {
                this.show(item, ItemType.Ai);
            }

            return;
        }

        if (this.options.hideSponsored) {
            this.hideSponsoredPanel();
            this.hideSponsoredPostsInNews();
            this.hideSponsoredPostsInFeeds();
            this.hideSponsoredReels();
        } else {
            for (const el of this.hiddenElements[ItemType.Ad]) {
                this.show(el, ItemType.Ad);
            }
        }

        if (this.options.hideAiContent) {
            this.hideAiGeneratedPostsInNews();
            this.hideAiGeneratedPostsInFeeds();
            this.hideAiReels();
        } else {
            for (const el of this.hiddenElements[ItemType.Ai]) {
                this.show(el, ItemType.Ai);
            }
        }
    };

    private updateListeners = (enabled: boolean) => {
        if (enabled) {
            if (this.updateScroll) return;

            this.updateScroll = scrollThrottle(this.onScroll, this.options.scrollThrottle);
            window.navigation.addEventListener("navigatesuccess", this.throttledUpdatePage);
            window.addEventListener("scroll", this.updateScroll, {signal: this.globalStore.scrollController.signal, passive: true});
        } else {
            for (const el of this.hiddenElements[ItemType.Ad]) {
                this.show(el, ItemType.Ad);
            }
            for (const el of this.hiddenElements[ItemType.Ai]) {
                this.show(el, ItemType.Ai);
            }

            if (!this.updateScroll) return;

            window.removeEventListener("scroll", this.updateScroll);
            window.navigation.removeEventListener("navigatesuccess", this.throttledUpdatePage);
            this.updateScroll = undefined;
            this.throttledUpdatePage.cancel();
        }
    };

    private hideSponsoredPanel = (selectorType = SelectorType.Agnostic) => {
        const selector = selectorType === SelectorType.Agnostic ? sponsoredPanelXPath : sponsoredPanelLocaleSensitiveXPath;
        const found = findByXPath(selector);

        if (isVisible(found)) {
            this.hide(found, ItemType.Ad);
            console.debug("Removed sponsored panel");
        }
    };

    private hideSponsoredPostsInNews = (selectorType = SelectorType.Agnostic) => {
        const wallSelector = selectorType === SelectorType.Agnostic ? newsXPath : newsLocaleSensitiveXPath;
        const wall = findByXPath(wallSelector);
        if (!wall) return;

        this.hideSponsoredByObfuscationContainer(wall, selectorType);
    };

    private hideAiGeneratedPostsInNews = (selectorType = SelectorType.Agnostic) => {
        const wallSelector = selectorType === SelectorType.Agnostic ? newsXPath : newsLocaleSensitiveXPath;
        const wall = findByXPath(wallSelector);
        if (!wall) return;

        const selector = selectorType === SelectorType.Agnostic ? aiLinkXPath : aiLinkLocaleSensitiveXPath;
        const foundItems = findAllByXPath(selector, wall);

        for (const item of foundItems) {
            if (isVisible(item)) {
                this.hide(item, ItemType.Ai);
                console.debug("Removed AI-generated post");
            }
        }
    };

    private hideSponsoredPostsInFeeds = () => {
        const feeds = findAllByXPath(feedXPath);
        if (!feeds) return;

        for (const feed of feeds) {
            this.hideSponsoredByContent(feed);
        }
    };

    private hideSponsoredReels = () => {
        const labels = isEmpty(this.options.customAdLabels) ? getLabels().ad : this.options.customAdLabels;
        const reels = findAllByXPath(getSponsoredReelXPath(labels));
        
        if (!reels) return;

        for (const reel of reels) {
            this.hide(reel, ItemType.Ad);
        }
    };

    private hideAiReels = () => {
        const labels = isEmpty(this.options.customAiLabels) ? getLabels().ai : this.options.customAiLabels;
        const reels = findAllByXPath(getAiReelXPath(labels));
        
        if (!reels) return;

        for (const reel of reels) {
            this.hide(reel, ItemType.Ai);
        }
    };

    private hideAiGeneratedPostsInFeeds = (selectorType = SelectorType.Agnostic) => {
        const feeds = findAllByXPath(feedXPath);
        if (!feeds) return;

        for (const feed of feeds) {
            const selector = selectorType === SelectorType.Agnostic ? aiLinkXPath : aiLinkLocaleSensitiveXPath;
            const foundItems = findAllByXPath(selector, feed);

            for (const item of foundItems) {
                if (isVisible(item)) {
                    this.hide(item, ItemType.Ai);
                    console.debug("Removed AI-generated post");
                }
            }
        }
    };

    private hideSponsoredByObfuscationContainer = (parent: Element, selectorType = SelectorType.Agnostic) => {
        const selector = selectorType === SelectorType.Agnostic ? sponsoredSvgXPath : sponsoredSvgLocaleSensitiveXPath;
        const chains = findAllChains(document, selector, obfuscationContainerSelector);

        for (const {last, container} of chains) {
            const found = findByXPath(getSponsoredXPath(last.id), parent);

            if (isVisible(found)) {
                this.hide(found, ItemType.Ad);
                container.textContent = "";
                console.debug("Removed sponsored post");
            }
        }
    };

    private hideSponsoredByContent = (feed: Element) => {
        const foundItems = findAllByXPath(sponsoredLinkContainerXPath, feed);

        for (const item of foundItems) {
            const outsideElements = getAllElementstOutsideParentBounds(item);

            for (const el of outsideElements) {
                el.remove();
            }

            sortChildrenByCssOrder(item);

            const sanitizedText = sanitizeString(item.textContent);

            if (includes(getLabels().ad, sanitizedText)) {
                const post = item.closest<HTMLElement>(articleSelector);

                if (isVisible(post)) {
                    this.hide(post, ItemType.Ad);
                    console.debug("Removed sponsored post");
                }
            }
        }
    };

    private hide = (element: HTMLElement, itemType: ItemType) => {
        element.style.display = "none";
        this.hiddenElements[itemType].push(element); 
        
        if (itemType === ItemType.Ad) {
            this.globalStore.update({
                blockedSponsoredItemsSession: this.globalStore.state.blockedSponsoredItemsSession + 1,
                blockedSponsoredItemsTotal: this.globalStore.state.blockedSponsoredItemsTotal + 1
            });
        }
        if (itemType === ItemType.Ai) {
            this.globalStore.update({
                blockedAiGeneratedItemsSession: this.globalStore.state.blockedAiGeneratedItemsSession + 1,
                blockedAiGeneratedItemsTotal: this.globalStore.state.blockedAiGeneratedItemsTotal + 1
            });
        }
    };
    
    private show = (element: HTMLElement, elementType: ItemType) => {
        element.style.removeProperty("display");
        pull(this.hiddenElements[elementType], element);
    };

    private shouldEnableOnCurrentPage = () => {
        const pathName = location.pathname;

        if (!this.options.enableInNewsFeed && pathName === "/") {
            return false;
        } else if (!this.options.enableInSearch && pathName.startsWith("/search")) {
            return false;
        } else if (!this.options.enableInGroups && pathName.startsWith("/groups")) {
            return false;
        } else if (!this.options.enableInReels && pathName.startsWith("/reel")) {
            return false;
        }

        return true;
    };
};
