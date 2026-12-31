import {getLanguage} from "./Utils";

export type Labels = {
    ad: string[],
    ai: string[],
};

const DefaultLabels: {[key: string]: Labels} = {
    en: {
        ad: ["Advertisment", "Ad"],
        ai: ["AI content"],
    },
    de: {
        ad: ["Anzeige"],
        ai: ["KI-Inhalt"],
    },
    es: {
        ad: ["Publicidad"],
        ai: ["Contenido de IA"],
    },
    it: {
        ad: ["Sponsorizzato", "Pubblicità"],
        ai: ["Contenuto IA"],
    },
    fr: {
        ad: ["Sponsorisé", "Publicité"],
        ai: ["Contenu IA"],
    },
    hi: {
        ad: ["कमीशन के लिए योग्य", "स्पोंसर्ड"],
        ai: ["AI कंटेंट"],
    },
    ar: {
        ad: ["مُموَّل", "إعلان"],
        ai: ["محتوى AI"],
    },
    zn_CH: {
        ad: ["赞助内容", "广告"],
        ai: ["AI 内容"],
    },
    zn_TW: {
        ad: ["助͏贊", "贊助", "廣告"],
        ai: ["AI 內容"],
    },
    pl: {
        ad: ["Sponsorowane"],
        ai: ["Treści utworzone przez SI", "Strona wygenerowana przez AI"],
    }
};

export const getLabels = (lang: string = getLanguage()) => DefaultLabels[lang];
