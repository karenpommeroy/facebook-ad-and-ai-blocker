



export enum SelectorType {
    Agnostic = "agnostic",
    LocaleSensitive = "locale-sensitive"
};

export const newsText = "Posty w Aktualnościach";
export const sponsoredText = "Sponsorowane";
export const aiContentText = "Treści utworzone przez SI";

export const textCheck = (labels: string[]) => labels.map((l) => `contains(., "${l}")`).join(" or ");

export const feedXPath = '//div[@role="main"]//div[@role="feed"]';
export const newsXPath = `.//div[@role="main"]//h3[normalize-space(text())][parent::*//div[@data-ad-rendering-role="profile_name"]]/..`;
export const newsLocaleSensitiveXPath = `//h3[normalize-space(text())="${newsText}"]/..`;
export const sponsoredSvgXPath = `//*[local-name()="svg" and not(@id)]/*[local-name()="text" and @id and not(@class) and normalize-space(text())]`;
export const sponsoredSvgLocaleSensitiveXPath = `//*[local-name()="svg"]/*[local-name()="text" and @id and not(@class) and normalize-space(.)="${sponsoredText}"]`;
export const sponsoredLinkXPath = '*[.//div[@role="article"]//a[@role="link" and contains(@href, "__cft__")]]';
export const sponsoredLinkContainerXPath = './/a[@role="link"]/span/span/span | .//a[@role="link"]/span/span[not(span)]';
export const sponsoredPanelXPath = `.//div[@role="complementary"]//div[@data-visualcompletion="ignore-late-mutation"][.//a[@role="link" and contains(@href, "https://l.facebook.com/l.php")]]`;
export const sponsoredPanelLocaleSensitiveXPath = `.//div[@role="complementary"]//div[@data-visualcompletion="ignore-late-mutation"][.//*[contains(., "${sponsoredText}")]]`;
// export const sponsoredReelXPath = `.//div[@role="main"]/div/div[.//div[@data-video-id]//video/parent::div//div[@data-instancekey]//div[@role="group"]//span[(${textCheck(sponsoredLabels)})]]`;
// export const aiReelXPath = `.//div[@role="main"]/div/div[.//div[@data-video-id]//video/parent::div//div[@data-instancekey]//span//div[@role="button" and (${textCheck(aiLabels)})]]`;
// export const aiLinkXPath = `./*/*[.//div[@role="button"]/parent::*//a[@role="link" and contains(@href, "__cft__")]//*[local-name()="use" and @*[local-name()="href"]]]`;
export const aiLinkXPath = `./*/*[.//div[@role="button"]/parent::*//a[@role="link" and contains(@href, "__cft__")]][//*[local-name()="use" and @*[local-name()="href"]]]`;
export const aiLinkLocaleSensitiveXPath = `./*/*[.//div[@role="button" and normalize-space(.)="${aiContentText}"]]`;

export const obfuscationContainerSelector = ".__fb-dark-mode";
export const articleSelector = "div[role='article']";

export const getSponsoredXPath = (id: string) => `*/*[.//a[@role="link"][.//*[local-name()="use" and @*[local-name()="href" and .="#${id}"]]]]`;

export const getSponsoredReelXPath = (labels: string[]) => {
    return `.//div[@role="main"]/div/div[.//div[@data-video-id]//video/parent::div//div[@data-instancekey]//div[@role="group"]//span[(${textCheck(labels)})]]`;
};

export const getAiReelXPath = (labels: string[]) => {    
    return `.//div[@role="main"]/div/div[.//div[@data-video-id]//video/parent::div//div[@data-instancekey]//span//div[@role="button" and (${textCheck(labels)})]]`;
};
