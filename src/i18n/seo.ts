import type { Locale } from "./config";

// Search and share copy per language. Page descriptions come from the page content (already translated),
// so this file only holds what the content does not: titles, keywords and the one-line definition of the site.
type Seo = {
  siteTitle: string;
  siteName: string;
  entity: string;
  share: string;
  keywords: string[];
  titles: Record<string, string>;
  crumbs: { home: string; notes: string };
  feedDesc: string;
};

export const SEO: Record<Locale, Seo> = {
  en: {
    siteTitle: "Zainab Ansell (Mama Zara) | Tourism Pioneer in Tanzania",
    siteName: "Zainab Ansell",
    entity: "Zainab Ansell, known as Mama Zara, is a Tanzanian entrepreneur and tourism pioneer who founded Zara Tanzania Adventures in 1986 and built an integrated ecosystem of tour operations, lodges and a community charity.",
    share: "Four decades of leadership in tourism and community development.",
    keywords: ["Zainab Ansell", "Mama Zara", "Zara Tanzania Adventures", "Tanzania tourism", "Kilimanjaro expeditions", "women in tourism", "sustainable tourism Tanzania", "Zara Tanzania Wild Camps"],
    titles: {
      home: "Zainab Ansell (Mama Zara) | Tourism Pioneer in Tanzania",
      profile: "Profile: Founder and CEO | Zainab Ansell",
      impact: "Impact: Jobs, Women and Education in Tanzania | Zainab Ansell",
      story: "Her Story: From a Ticketing Desk to 40 Years in Tourism",
      recognition: "Awards and Honours | Zainab Ansell, Mama Zara",
      notes: "News & Stories about Zainab Ansell",
      contact: "Contact: Press, Speaking and Partnerships | Zainab Ansell",
    },
    crumbs: { home: "Home", notes: "News & Stories" },
    feedDesc: "Stories, profiles and award announcements about Zainab Ansell, known as Mama Zara.",
  },
  sw: {
    siteTitle: "Zainab Ansell (Mama Zara) | Mwanzilishi wa Utalii Tanzania",
    siteName: "Zainab Ansell",
    entity: "Zainab Ansell, anayejulikana kama Mama Zara, ni mjasiriamali wa Kitanzania na mwanzilishi wa utalii aliyeanzisha Zara Tanzania Adventures mwaka 1986 na kujenga mfumo jumuishi wa safari, hoteli za nyikani na taasisi ya hisani ya jamii.",
    share: "Miaka arobaini ya kutenda, si kusema.",
    keywords: ["Zainab Ansell", "Mama Zara", "Zara Tanzania Adventures", "utalii Tanzania", "safari za Kilimanjaro", "wanawake katika utalii", "utalii endelevu Tanzania", "Zara Tanzania Wild Camps"],
    titles: {
      home: "Zainab Ansell (Mama Zara) | Mwanzilishi wa Utalii Tanzania",
      profile: "Wasifu: Mwanzilishi na Mkurugenzi Mtendaji | Zainab Ansell",
      impact: "Athari: Ajira, Wanawake na Elimu Tanzania | Zainab Ansell",
      story: "Hadithi Yake: Kutoka Dawati la Tiketi hadi Miaka 40 ya Utalii",
      recognition: "Tuzo na Heshima | Zainab Ansell, Mama Zara",
      notes: "Makala: Habari na Hadithi kuhusu Zainab Ansell",
      contact: "Mawasiliano: Habari, Mazungumzo na Ushirikiano | Zainab Ansell",
    },
    crumbs: { home: "Nyumbani", notes: "Makala" },
    feedDesc: "Habari, wasifu na matangazo ya tuzo kumhusu Zainab Ansell, anayejulikana kama Mama Zara.",
  },
  fr: {
    siteTitle: "Zainab Ansell (Mama Zara) | Pionnière du tourisme en Tanzanie",
    siteName: "Zainab Ansell",
    entity: "Zainab Ansell, connue sous le nom de Mama Zara, est une entrepreneure tanzanienne et pionnière du tourisme qui a fondé Zara Tanzania Adventures en 1986 et bâti un écosystème intégré de circuits, de lodges et d’une fondation caritative.",
    share: "Quarante ans à agir, pas à parler.",
    keywords: ["Zainab Ansell", "Mama Zara", "Zara Tanzania Adventures", "tourisme Tanzanie", "expéditions Kilimandjaro", "femmes dans le tourisme", "tourisme durable Tanzanie", "Zara Tanzania Wild Camps"],
    titles: {
      home: "Zainab Ansell (Mama Zara) | Pionnière du tourisme en Tanzanie",
      profile: "Profil : fondatrice et directrice générale | Zainab Ansell",
      impact: "Impact : emplois, femmes et éducation en Tanzanie | Zainab Ansell",
      story: "Son histoire : d’un guichet à 40 ans de tourisme",
      recognition: "Distinctions et prix | Zainab Ansell, Mama Zara",
      notes: "Notes : actualités et articles sur Zainab Ansell",
      contact: "Contact : presse, conférences et partenariats | Zainab Ansell",
    },
    crumbs: { home: "Accueil", notes: "Notes" },
    feedDesc: "Articles, portraits et annonces de distinctions sur Zainab Ansell, connue sous le nom de Mama Zara.",
  },
  ar: {
    siteTitle: "زينب أنسل (ماما زارا) | رائدة السياحة في تنزانيا",
    siteName: "زينب أنسل",
    entity: "زينب أنسل، المعروفة باسم ماما زارا، رائدة أعمال تنزانية ورائدة في السياحة أسست Zara Tanzania Adventures عام 1986 وبنت منظومة متكاملة من الرحلات والنُّزُل ومؤسسة خيرية مجتمعية.",
    share: "أربعون عاماً من العمل لا الكلام.",
    keywords: ["زينب أنسل", "ماما زارا", "Zara Tanzania Adventures", "السياحة في تنزانيا", "تسلق كليمنجارو", "المرأة في السياحة", "السياحة المستدامة", "Zara Tanzania Wild Camps"],
    titles: {
      home: "زينب أنسل (ماما زارا) | رائدة السياحة في تنزانيا",
      profile: "الملف الشخصي: المؤسسة والرئيسة التنفيذية | زينب أنسل",
      impact: "الأثر: الوظائف والمرأة والتعليم في تنزانيا | زينب أنسل",
      story: "قصتها: من مكتب حجز التذاكر إلى 40 عاماً في السياحة",
      recognition: "الجوائز والتكريمات | زينب أنسل، ماما زارا",
      notes: "مدوّنات: أخبار وقصص عن زينب أنسل",
      contact: "تواصل: الصحافة والمحاضرات والشراكات | زينب أنسل",
    },
    crumbs: { home: "الرئيسية", notes: "مدوّنات" },
    feedDesc: "قصص وملفات تعريفية وإعلانات جوائز عن زينب أنسل، المعروفة باسم ماما زارا.",
  },
  zh: {
    siteTitle: "扎伊纳卜·安塞尔（Mama Zara）｜坦桑尼亚旅游业先行者",
    siteName: "扎伊纳卜·安塞尔",
    entity: "扎伊纳卜·安塞尔，人称 Mama Zara，是坦桑尼亚企业家和旅游业先行者，1986 年创办 Zara Tanzania Adventures，并建立起涵盖旅行运营、旅舍与社区慈善机构的一体化生态体系。",
    share: "四十年，行胜于言。",
    keywords: ["扎伊纳卜·安塞尔", "Mama Zara", "Zara Tanzania Adventures", "坦桑尼亚旅游", "乞力马扎罗登山", "女性与旅游业", "坦桑尼亚可持续旅游", "Zara Tanzania Wild Camps"],
    titles: {
      home: "扎伊纳卜·安塞尔（Mama Zara）｜坦桑尼亚旅游业先行者",
      profile: "简介：创始人兼首席执行官｜扎伊纳卜·安塞尔",
      impact: "影响：坦桑尼亚的就业、女性与教育｜扎伊纳卜·安塞尔",
      story: "她的故事：从订票柜台到四十年旅游事业",
      recognition: "奖项与荣誉｜扎伊纳卜·安塞尔（Mama Zara）",
      notes: "笔记：关于扎伊纳卜·安塞尔的报道",
      contact: "联系：媒体、演讲与合作｜扎伊纳卜·安塞尔",
    },
    crumbs: { home: "首页", notes: "笔记" },
    feedDesc: "关于扎伊纳卜·安塞尔（Mama Zara）的报道、人物介绍和获奖公告。",
  },
};
