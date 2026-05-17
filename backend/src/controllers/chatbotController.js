import { randomUUID } from "crypto";
import productModel from "../models/productModel.js";
import chatModel from "../models/chatModel.js";

/* =========================================================
   CENTRALFASHION AI STYLIST - CHATBOT CONTROLLER
   - Hiểu tiếng Việt có dấu và không dấu
   - Tư vấn thời trang như stylist
   - Trả lời chính sách: giao hàng, thanh toán, đổi trả
   - Tư vấn size
   - Gợi ý sản phẩm thật từ MongoDB
   - Lưu lịch sử hội thoại
========================================================= */

/* =========================================================
   1. TEXT HELPERS
========================================================= */

const normalizeText = (text = "") => {
  return text
    .toString()
    .toLowerCase()
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
};

const escapeRegex = (text = "") => {
  return normalizeText(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const hasWord = (text, word) => {
  const normalizedText = normalizeText(text);
  const normalizedWord = escapeRegex(word);
  const regex = new RegExp(`(^|\\s)${normalizedWord}(\\s|$)`, "i");
  return regex.test(normalizedText);
};

const hasAnyWord = (text, words = []) => {
  return words.some((word) => hasWord(text, word));
};

const hasPhrase = (text, phrase) => {
  return normalizeText(text).includes(normalizeText(phrase));
};

const hasAnyPhrase = (text, phrases = []) => {
  return phrases.some((phrase) => hasPhrase(text, phrase));
};

const formatCurrency = (value) => {
  return Number(value || 0).toLocaleString("vi-VN") + "đ";
};

/* =========================================================
   2. KEYWORDS
========================================================= */

const VIETNAMESE_KEYWORDS = {
  greeting: [
    "xin chào",
    "chào",
    "chào bạn",
    "chào shop",
    "shop ơi",
    "bạn ơi",
    "alo",
    "hello",
    "hi",
    "hey",
  ],

  thanks: [
    "cảm ơn",
    "cảm ơn bạn",
    "cảm ơn shop",
    "thank",
    "thanks",
    "ok cảm ơn",
    "được rồi",
    "tốt quá",
    "hay quá",
  ],

  shipping: [
    "ship",
    "giao hàng",
    "vận chuyển",
    "gửi hàng",
    "nhận hàng",
    "giao tới",
    "giao đến",
    "có giao hàng",
    "có ship",
    "ship được không",
    "ship tới",
    "ship đến",
    "bao lâu nhận hàng",
    "phí ship",
    "miễn phí ship",
    "giao áo tới",
    "giao sản phẩm tới",
  ],

  payment: [
    "thanh toán",
    "trả tiền",
    "momo",
    "chuyển khoản",
    "cod",
    "thanh toán khi nhận hàng",
    "thẻ ngân hàng",
    "trả bằng momo",
    "trả bằng thẻ",
  ],

  returnPolicy: [
    "đổi trả",
    "đổi hàng",
    "trả hàng",
    "hoàn tiền",
    "đổi size",
    "không vừa",
    "hàng lỗi",
    "đổi được không",
    "mặc không vừa",
    "size không vừa",
  ],

  weatherHot: [
    "trời nóng",
    "nóng quá",
    "nóng bức",
    "thời tiết nóng",
    "mùa hè",
    "mặc gì cho mát",
    "mang gì cho mát",
    "mặc gì cho thoáng",
    "mang gì cho thoáng",
    "đồ mát",
    "đồ thoáng",
    "mặc gì để không bị nóng",
    "đi trời nóng",
  ],

  weatherCold: [
    "trời lạnh",
    "lạnh quá",
    "mùa đông",
    "mặc gì cho ấm",
    "mang gì cho ấm",
    "giữ ấm",
    "đi trời lạnh",
  ],

  weatherRain: [
    "trời mưa",
    "mùa mưa",
    "đi mưa",
    "mưa mặc gì",
    "mưa nên mặc gì",
  ],

  outfitGoingOut: [
  "đi chơi",
  "đồ đi chơi",
  "mặc gì đi chơi",
  "mang gì đi chơi",
  "đi chơi mang gì",
  "đi chơi mặc gì",
  "đi chơi nên mặc gì",
  "đi chơi nên mang gì",
  "đi chơi nên mặc đồ gì",
  "đi chơi nên mang đồ gì",
  "phối đồ đi chơi",
  "outfit đi chơi",
  "cuối tuần mặc gì",
  "đi cafe",
  "đi cà phê",
  "đi cafe mặc gì",
  "đi cà phê mặc gì",
  "đi cafe mang gì",
  "đi cà phê mang gì",
  "đi cafe nên mặc gì",
  "đi cà phê nên mặc gì",
  "đi cafe nên mang gì",
  "đi cà phê nên mang gì",
  "đi dạo mặc gì",
  "đi dạo mang gì",
],

  outfitWork: [
    "công sở",
    "đi làm",
    "đồ đi làm",
    "mặc gì đi làm",
    "đi làm nên mặc gì",
    "phối đồ công sở",
    "đồ công sở",
    "trang phục công sở",
  ],

  outfitParty: [
    "dự tiệc",
    "đi tiệc",
    "outfit đi tiệc",
    "mặc gì đi tiệc",
    "đầm đi tiệc",
    "váy đi tiệc",
    "tiệc cưới",
    "sinh nhật",
  ],

  sizeAdvice: [
    "size",
    "kích thước",
    "cao",
    "nặng",
    "mặc vừa",
    "chọn cỡ",
    "chọn size",
    "mang size",
    "mặc size",
    "nên mặc cỡ nào",
    "nên mặc size nào",
    "tôi cao",
    "tôi nặng",
  ],

  bestseller: [
    "bán chạy",
    "sản phẩm hot",
    "đồ hot",
    "nổi bật",
    "phổ biến",
    "hot nhất",
    "best seller",
    "bestseller",
    "mẫu hot",
    "mẫu bán chạy",
  ],

  styleConsultation: [
    "tôi không biết mặc gì",
    "không biết phối đồ",
    "tôi mặc đồ không đẹp",
    "tôi cần tư vấn",
    "tôi cần gợi ý",
    "giúp tôi chọn đồ",
    "tôi muốn thay đổi phong cách",
    "phong cách nào hợp với tôi",
    "tư vấn phong cách",
    "mặc sao cho đẹp",
    "phối sao cho đẹp",
  ],

  productCategories: {
    ao: [
      "áo",
      "áo thun",
      "áo phông",
      "áo sơ mi",
      "áo khoác",
      "áo polo",
      "hoodie",
      "shirt",
      "t-shirt",
      "top",
      "topwear",
    ],
    quan: [
      "quần",
      "quần jeans",
      "quần jean",
      "quần dài",
      "quần short",
      "quần tây",
      "pants",
      "jeans",
      "trousers",
      "bottomwear",
    ],
    vay: ["váy", "đầm", "dress"],
    giay: ["giày", "shoes", "sneaker", "dép", "sandal"],
    tui: ["túi", "túi xách", "bag", "balo"],
  },

  colors: {
    trang: ["trắng", "màu trắng", "white"],
    den: ["đen", "màu đen", "black"],
    do: ["đỏ", "màu đỏ", "red"],
    xanh: ["xanh", "màu xanh", "blue", "green"],
    hong: ["hồng", "màu hồng", "pink"],
    vang: ["vàng", "màu vàng", "yellow"],
    nau: ["nâu", "màu nâu", "brown"],
    be: ["be", "màu be", "beige"],
    xam: ["xám", "màu xám", "gray", "grey"],
  },

 gender: {
  nam: ["nam", "đồ nam", "cho nam", "men", "male"],
  nu: ["nữ", "đồ nữ", "cho nữ", "women", "female"],
  treEm: [
    "trẻ em",
    "tre em",
    "bé",
    "be",
    "bé trai",
    "be trai",
    "bé gái",
    "be gai",
    "con gái",
    "con gai",
    "con trai",
    "con trai",
    "kids",
    "kid",
    "girls",
    "girl",
    "boys",
    "boy",
  ],
},

  shoppingActions: [
    "mua",
    "tìm",
    "kiếm",
    "cần",
    "chọn",
    "gợi ý",
    "sản phẩm",
    "tìm đồ",
    "kiếm đồ",
    "có áo",
    "có quần",
    "có váy",
    "có đầm",
  ],
};

/* =========================================================
   3. EXTRACT COLOR
   Tránh lỗi "đồ" bị hiểu nhầm thành "đỏ"
========================================================= */

const extractColorKeywords = (message) => {
  const originalText = message.toString().toLowerCase();
  const text = normalizeText(message);
  const colors = [];

  const addColor = (colorGroup = []) => {
    colors.push(...colorGroup);
  };

  if (
    originalText.includes("trắng") ||
    text.includes("mau trang") ||
    hasWord(text, "white")
  ) {
    addColor(VIETNAMESE_KEYWORDS.colors.trang);
  }

  if (
    originalText.includes("đen") ||
    text.includes("mau den") ||
    hasWord(text, "black")
  ) {
    addColor(VIETNAMESE_KEYWORDS.colors.den);
  }

  if (
    originalText.includes("xanh") ||
    text.includes("mau xanh") ||
    hasWord(text, "blue") ||
    hasWord(text, "green")
  ) {
    addColor(VIETNAMESE_KEYWORDS.colors.xanh);
  }

  if (
    originalText.includes("hồng") ||
    text.includes("mau hong") ||
    hasWord(text, "pink")
  ) {
    addColor(VIETNAMESE_KEYWORDS.colors.hong);
  }

  if (
    originalText.includes("vàng") ||
    text.includes("mau vang") ||
    hasWord(text, "yellow")
  ) {
    addColor(VIETNAMESE_KEYWORDS.colors.vang);
  }

  if (
    originalText.includes("nâu") ||
    text.includes("mau nau") ||
    hasWord(text, "brown")
  ) {
    addColor(VIETNAMESE_KEYWORDS.colors.nau);
  }

  if (
    originalText.includes("màu be") ||
    text.includes("mau be") ||
    hasWord(text, "beige")
  ) {
    addColor(VIETNAMESE_KEYWORDS.colors.be);
  }

  if (
    originalText.includes("xám") ||
    text.includes("mau xam") ||
    hasWord(text, "gray") ||
    hasWord(text, "grey")
  ) {
    addColor(VIETNAMESE_KEYWORDS.colors.xam);
  }

  const hasVietnameseRed = originalText.includes("đỏ");

  const hasClearRedPhrase =
    originalText.includes("màu đỏ") ||
    text.includes("mau do") ||
    hasWord(text, "red");

  const hasProductRedPattern =
    /\b(ao|quan|vay|dam|giay|tui)\s+do\b/.test(text) &&
    !/\bdo\s+(gi|di|choi|lam|tiec)\b/.test(text);

  if (hasVietnameseRed || hasClearRedPhrase || hasProductRedPattern) {
    addColor(VIETNAMESE_KEYWORDS.colors.do);
  }

  return [...new Set(colors)];
};

/* =========================================================
   4. EXTRACT BASIC INFO
========================================================= */

const extractMaxPrice = (message) => {
  const text = normalizeText(message);

  const isSizeQuestion = hasAnyPhrase(text, [
    "cao",
    "nang",
    "kg",
    "size",
    "mac size",
    "chon size",
    "mang size",
  ]);

  if (isSizeQuestion) {
    const hasPriceKeyword =
      hasAnyPhrase(text, [
        "duoi",
        "toi da",
        "khong qua",
        "gia",
        "ngan sach",
        "nghin",
        "trieu",
      ]) || /\d+\s*k\b/.test(text);

    if (!hasPriceKeyword) return null;
  }

  const pricePatterns = [
    /(?:duoi|toi da|nho hon|khong qua|tam|khoang|gia|ngan sach)\s*(\d+(?:[.,]\d+)?)\s*(k|nghin|ngan|trieu)?/,
    /(\d+(?:[.,]\d+)?)\s*(k|nghin|ngan|trieu)/,
    /(\d{5,})/,
  ];

  for (const pattern of pricePatterns) {
    const match = text.match(pattern);

    if (match) {
      const number = parseFloat(match[1].replace(",", "."));
      const unit = match[2];

      if (!number) return null;

      if (unit === "trieu") return number * 1000000;

      if (unit === "k" || unit === "nghin" || unit === "ngan") {
        return number * 1000;
      }

      if (number >= 10000) return number;

      return number * 1000;
    }
  }

  return null;
};

const extractSize = (message) => {
  const text = normalizeText(message);
  const match = text.match(/\b(s|m|l|xl|xxl)\b/i);

  if (!match) return null;

  return match[1].toUpperCase();
};

const extractHeightWeight = (message) => {
  const text = normalizeText(message);

  let height = null;
  let weight = null;

  const heightMatch1 = text.match(/(\d+)\s*m\s*(\d+)/);
  const heightMatch2 = text.match(/(\d{3})\s*cm/);
  const weightMatch = text.match(/(\d{2,3})\s*(kg|ki|kilo)/);

  if (heightMatch1) {
    height = Number(heightMatch1[1]) * 100 + Number(heightMatch1[2]);
  } else if (heightMatch2) {
    height = Number(heightMatch2[1]);
  }

  if (weightMatch) {
    weight = Number(weightMatch[1]);
  }

  return { height, weight };
};

const suggestSize = (height, weight) => {
  if (!weight) return null;

  if (weight < 50) return "S";
  if (weight >= 50 && weight < 62) return "M";
  if (weight >= 62 && weight < 74) return "L";
  if (weight >= 74 && weight < 86) return "XL";
  return "XXL";
};

/* =========================================================
   5. INTENT DETECTION
========================================================= */

const detectIntent = (message) => {
  const text = normalizeText(message);

  // Chính sách phải đặt trước greeting để tránh "ship" bị hiểu nhầm là "hi"
  if (hasAnyPhrase(text, VIETNAMESE_KEYWORDS.shipping)) {
    return "shipping_policy";
  }

  if (hasAnyPhrase(text, VIETNAMESE_KEYWORDS.payment)) {
    return "payment_policy";
  }

  if (hasAnyPhrase(text, VIETNAMESE_KEYWORDS.returnPolicy)) {
    return "return_policy";
  }

  if (
    hasAnyWord(text, ["chao", "alo", "hello", "hi", "hey"]) ||
    hasAnyPhrase(text, [
      "xin chào",
      "chào bạn",
      "chào shop",
      "shop ơi",
      "bạn ơi",
      "hello shop",
      "hi shop",
    ])
  ) {
    return "greeting";
  }

  if (hasAnyPhrase(text, VIETNAMESE_KEYWORDS.thanks)) {
    return "thanks";
  }

  if (
    hasAnyPhrase(text, VIETNAMESE_KEYWORDS.weatherHot) ||
    hasAnyPhrase(text, VIETNAMESE_KEYWORDS.weatherCold) ||
    hasAnyPhrase(text, VIETNAMESE_KEYWORDS.weatherRain)
  ) {
    return "weather_advice";
  }

  if (hasAnyPhrase(text, VIETNAMESE_KEYWORDS.sizeAdvice)) {
    return "size_advice";
  }

  if (hasAnyPhrase(text, VIETNAMESE_KEYWORDS.bestseller)) {
    return "bestseller";
  }

  if (
    hasAnyPhrase(text, VIETNAMESE_KEYWORDS.outfitGoingOut) ||
    hasAnyPhrase(text, VIETNAMESE_KEYWORDS.outfitWork) ||
    hasAnyPhrase(text, VIETNAMESE_KEYWORDS.outfitParty)
  ) {
    return "outfit_advice";
  }

  if (
  hasAnyPhrase(text, VIETNAMESE_KEYWORDS.styleConsultation) ||
  hasAnyPhrase(text, [
    "tư vấn quần áo",
    "tư vấn đồ",
    "tư vấn thời trang",
    "tư vấn trang phục",
    "giúp tôi tư vấn",
    "giúp tôi chọn đồ",
    "bạn có thể tư vấn quần áo",
    "bạn tư vấn quần áo",
    "bạn có thể tư vấn đồ",
    "tư vấn giúp tôi",
  ])
) {
  return "style_consultation";
}
  const hasShoppingAction = hasAnyPhrase(
  text,
  VIETNAMESE_KEYWORDS.shoppingActions
);

const hasProductKeyword = Object.values(
  VIETNAMESE_KEYWORDS.productCategories
)
  .flat()
  .some((keyword) => hasPhrase(text, keyword));

const hasGenericProductKeyword = hasAnyPhrase(text, [
  "sản phẩm",
  "san pham",
  "đồ",
  "do",
  "món",
  "mon",
  "item",
]);

const hasGenderKeyword =
  hasAnyPhrase(text, VIETNAMESE_KEYWORDS.gender.nam) ||
  hasAnyPhrase(text, VIETNAMESE_KEYWORDS.gender.nu) ||
  hasAnyPhrase(text, VIETNAMESE_KEYWORDS.gender.treEm);

const hasPriceKeyword = extractMaxPrice(message) !== null;
const hasSizeKeyword = extractSize(message) !== null;
const hasColorKeyword = extractColorKeywords(message).length > 0;

if (
  (hasProductKeyword || hasGenericProductKeyword) &&
  (hasShoppingAction ||
    hasPriceKeyword ||
    hasSizeKeyword ||
    hasGenderKeyword ||
    hasColorKeyword)
) {
  return "product_recommendation";
}

return "unknown";
}

/* =========================================================
   6. CRITERIA EXTRACTION
========================================================= */

const extractCriteria = (message) => {
  const text = normalizeText(message);

  const criteria = {
    rawText: text,
    intent: detectIntent(message),
    maxPrice: extractMaxPrice(message),
    size: extractSize(message),
    weatherType: null,
    categoryKeywords: [],
    genderKeywords: [],
    colorKeywords: [],
    contextKeywords: [],
  };

  // Thời tiết nóng / mùa hè
  if (
    criteria.intent === "weather_advice" &&
    hasAnyPhrase(text, VIETNAMESE_KEYWORDS.weatherHot)
  ) {
    criteria.weatherType = "hot";

    criteria.categoryKeywords.push(
      "áo thun",
      "áo phông",
      "shirt",
      "t-shirt",
      "top",
      "topwear",
      "cotton"
    );

    criteria.contextKeywords.push(
      "mùa hè",
      "mát",
      "thoáng",
      "casual",
      "cotton",
      "basic"
    );
  }

  // Thời tiết lạnh / mùa đông
  if (
    criteria.intent === "weather_advice" &&
    hasAnyPhrase(text, VIETNAMESE_KEYWORDS.weatherCold)
  ) {
    criteria.weatherType = "cold";

    criteria.categoryKeywords.push(
      "áo khoác",
      "hoodie",
      "jacket",
      "sweater",
      "coat",
      "long sleeve",
      "áo dài tay",
      "giữ ấm"
    );

    criteria.contextKeywords.push(
      "giữ ấm",
      "mùa đông",
      "ấm",
      "warm",
      "cold"
    );
  }

  // Trời mưa
  if (
    criteria.intent === "weather_advice" &&
    hasAnyPhrase(text, VIETNAMESE_KEYWORDS.weatherRain)
  ) {
    criteria.weatherType = "rain";

    criteria.categoryKeywords.push(
      "áo khoác",
      "quần",
      "jacket",
      "bottomwear"
    );

    criteria.contextKeywords.push(
      "trời mưa",
      "gọn gàng",
      "dễ di chuyển"
    );
  }

  // Outfit đi chơi
  if (
    criteria.intent === "outfit_advice" &&
    hasAnyPhrase(text, VIETNAMESE_KEYWORDS.outfitGoingOut)
  ) {
    criteria.categoryKeywords.push(
      "áo",
      "quần",
      "quần tây",
      "quần dài",
      "áo thun",
      "áo phông",
      "shirt",
      "t-shirt",
      "top",
      "topwear",
      "pants",
      "jeans",
      "trousers",
      "bottomwear"
    );

    criteria.contextKeywords.push("đi chơi", "casual", "basic", "thoải mái");
  }

  // Outfit công sở / đi làm
  if (
    criteria.intent === "outfit_advice" &&
    hasAnyPhrase(text, VIETNAMESE_KEYWORDS.outfitWork)
  ) {
    criteria.categoryKeywords.push(
      "áo",
      "quần",
      "áo sơ mi",
      "shirt",
      "top",
      "topwear",
      "pants",
      "bottomwear"
    );

    criteria.contextKeywords.push("công sở", "office", "formal", "lịch sự");
  }

  // Outfit dự tiệc
  if (
    criteria.intent === "outfit_advice" &&
    hasAnyPhrase(text, VIETNAMESE_KEYWORDS.outfitParty)
  ) {
    criteria.categoryKeywords.push("váy", "đầm", "dress", "áo", "top", "topwear");
    criteria.contextKeywords.push("dự tiệc", "party", "dress");
  }

  // Tư vấn phong cách chung
  if (criteria.intent === "style_consultation") {
    criteria.categoryKeywords.push(
      "áo",
      "quần",
      "áo thun",
      "shirt",
      "t-shirt",
      "topwear",
      "bottomwear"
    );

    criteria.contextKeywords.push("basic", "casual", "dễ phối");
  }

  // Danh mục sản phẩm
  if (hasAnyPhrase(text, VIETNAMESE_KEYWORDS.productCategories.ao)) {
    criteria.categoryKeywords.push("áo", "shirt", "t-shirt", "top", "topwear");
  }

  if (hasAnyPhrase(text, VIETNAMESE_KEYWORDS.productCategories.quan)) {
    criteria.categoryKeywords.push(
      "quần",
      "pants",
      "jeans",
      "trousers",
      "bottomwear"
    );
  }

  if (hasAnyPhrase(text, VIETNAMESE_KEYWORDS.productCategories.vay)) {
    criteria.categoryKeywords.push("váy", "đầm", "dress");
  }

  if (hasAnyPhrase(text, VIETNAMESE_KEYWORDS.productCategories.giay)) {
    criteria.categoryKeywords.push("giày", "shoes");
  }

  if (hasAnyPhrase(text, VIETNAMESE_KEYWORDS.productCategories.tui)) {
    criteria.categoryKeywords.push("túi", "bag");
  }

  // Nam / nữ / trẻ em
  if (hasAnyPhrase(text, VIETNAMESE_KEYWORDS.gender.nam)) {
    criteria.genderKeywords.push("nam", "men", "male");
  }
  if (hasAnyPhrase(text, VIETNAMESE_KEYWORDS.gender.nu)) {
    criteria.genderKeywords.push("nữ", "nu", "women", "female");
  }

  if (hasAnyPhrase(text, VIETNAMESE_KEYWORDS.gender.treEm)) {
    criteria.genderKeywords.push("trẻ em", "kids", "kid", "girls", "girl", "boys", "boy");
  }

  // Màu sắc
  criteria.colorKeywords.push(...extractColorKeywords(message));

  criteria.categoryKeywords = [...new Set(criteria.categoryKeywords)];
  criteria.genderKeywords = [...new Set(criteria.genderKeywords)];
  criteria.colorKeywords = [...new Set(criteria.colorKeywords)];
  criteria.contextKeywords = [...new Set(criteria.contextKeywords)];

  return criteria;
};

/* =========================================================
   7. PRODUCT MATCHING
========================================================= */

const productText = (product) => {
  return normalizeText(
    `${product.name || ""} ${product.description || ""} ${
      product.category || ""
    } ${product.subCategory || ""}`
  );
};
const productCoreText = (product) => {
  return normalizeText(
    `${product.name || ""} ${product.category || ""} ${
      product.subCategory || ""
    }`
  );
};
const getRealProductType = (product) => {
 const text = productText(product);
  const coreText = productCoreText(product);
  let score = 0;
  const reasons = [];

  if (
    coreText.includes("dress") ||
    coreText.includes("vay") ||
    coreText.includes("dam")
  ) {
    return "dress";
  }

  if (
    coreText.includes("trousers") ||
    coreText.includes("pants") ||
    coreText.includes("jeans") ||
    coreText.includes("jogger") ||
    coreText.includes("bottomwear") ||
    coreText.includes("quan")
  ) {
    return "bottomwear";
  }

  if (
    coreText.includes("shirt") ||
    coreText.includes("t-shirt") ||
    coreText.includes("top") ||
    coreText.includes("topwear") ||
    coreText.includes("polo") ||
    coreText.includes("hoodie") ||
    coreText.includes("jacket") ||
    coreText.includes("sweater") ||
    coreText.includes("ao")
  ) {
    return "topwear";
  }

  return "other";
};

const hasKeyword = (targetText, keywords = []) => {
  const text = normalizeText(targetText);
  return keywords.some((keyword) => text.includes(normalizeText(keyword)));
};

const hasExactWord = (targetText, keyword) => {
  const escapedKeyword = escapeRegex(keyword);
  const regex = new RegExp(`(^|\\s|\\b)${escapedKeyword}(\\s|\\b|$)`, "i");
  return regex.test(normalizeText(targetText));
};

const matchGender = (product, criteria) => {
  if (criteria.genderKeywords.length === 0) return true;

  const category = normalizeText(product.category || "");
  const subCategory = normalizeText(product.subCategory || "");
  const fullText = productText(product);

  const isLookingForMen =
    criteria.genderKeywords.includes("nam") ||
    criteria.genderKeywords.includes("men") ||
    criteria.genderKeywords.includes("male");

  const isLookingForWomen =
    criteria.genderKeywords.includes("nữ") ||
    criteria.genderKeywords.includes("nu") ||
    criteria.genderKeywords.includes("women") ||
    criteria.genderKeywords.includes("female");

  const isLookingForKids =
    criteria.genderKeywords.includes("trẻ em") ||
    criteria.genderKeywords.includes("kids") ||
    criteria.genderKeywords.includes("kid") ||
    criteria.genderKeywords.includes("girls") ||
    criteria.genderKeywords.includes("girl") ||
    criteria.genderKeywords.includes("boys") ||
    criteria.genderKeywords.includes("boy");

  if (isLookingForMen) {
    return (
      category === "men" ||
      category === "nam" ||
      subCategory === "men" ||
      hasExactWord(fullText, "nam") ||
      hasExactWord(fullText, "men") ||
      hasExactWord(fullText, "male")
    );
  }

  if (isLookingForWomen) {
  return (
    category === "women" ||
    category === "woman" ||
    category === "nu" ||
    category === "female" ||
    subCategory === "women" ||
    subCategory === "woman" ||
    subCategory === "nu" ||
    subCategory === "female" ||
    hasExactWord(fullText, "nu") ||
    hasExactWord(fullText, "women") ||
    hasExactWord(fullText, "woman") ||
    hasExactWord(fullText, "female")
  );
}

  if (isLookingForKids) {
    return (
      category === "kids" ||
      category === "kid" ||
      category === "tre em" ||
      subCategory === "kids" ||
      hasExactWord(fullText, "kids") ||
      hasExactWord(fullText, "kid") ||
      hasExactWord(fullText, "girls") ||
      hasExactWord(fullText, "girl") ||
      hasExactWord(fullText, "boys") ||
      hasExactWord(fullText, "boy") ||
      hasPhrase(fullText, "tre em") ||
      hasPhrase(fullText, "be gai") ||
      hasPhrase(fullText, "be trai")
    );
  }

  return true;
};

const matchCategoryKeywords = (product, criteria) => {
  if (!criteria.categoryKeywords || criteria.categoryKeywords.length === 0) {
    return true;
  }
const isColdWeatherProduct = (product) => {
  const text = productText(product);

  const isRainProduct = hasKeyword(text, [
    "áo mưa",
    "ao mua",
    "rain jacket",
    "raincoat",
    "rain coat",
    "waterproof",
    "water-resistant",
    "water resistant",
    "rainy",
    "wet weather",
  ]);

  const isHotProduct = hasKeyword(text, [
    "summer",
    "hot weather",
    "thoáng mát",
    "thoang mat",
    "mùa hè",
    "mua he",
    "short sleeve",
    "áo thun",
    "ao thun",
    "t-shirt",
    "cotton basic",
    "summer cotton",
  ]);

  if (isRainProduct || isHotProduct) {
    return false;
  }

  return hasKeyword(text, [
    "hoodie",
    "winter hoodie",
    "warm hoodie",
    "áo hoodie",
    "ao hoodie",
    "sweater",
    "coat",
    "winter",
    "cold weather",
    "warm",
    "giữ ấm",
    "giu am",
    "long sleeve",
    "áo dài tay",
    "ao dai tay",
    "mùa đông",
    "mua dong",
    "mùa lạnh",
    "mua lanh",
  ]);
};

const isRainWeatherProduct = (product) => {
  const text = productText(product);

  return hasKeyword(text, [
    "áo mưa",
    "ao mua",
    "áo khoác mưa",
    "ao khoac mua",
    "rain jacket",
    "raincoat",
    "rain coat",
    "waterproof",
    "water-resistant",
    "water resistant",
    "rainy day",
    "rainy days",
    "rainy weather",
    "wet weather",
    "đi mưa",
    "di mua",
    "mùa mưa",
    "mua mua",
    "trời mưa",
    "troi mua",
  ]);
};


  const realType = getRealProductType(product);

  const normalizedKeywords = criteria.categoryKeywords.map((keyword) =>
    normalizeText(keyword)
  );

  const lookingForDress = normalizedKeywords.some((keyword) =>
    ["vay", "dam", "dress"].includes(keyword)
  );

  if (lookingForDress) {
    return realType === "dress";
  }

  const lookingForBottom = normalizedKeywords.some((keyword) =>
    [
      "quan",
      "quan jeans",
      "quan jean",
      "quan tay",
      "quan dai",
      "pants",
      "jeans",
      "trousers",
      "bottomwear",
      "jogger",
    ].includes(keyword)
  );

  if (lookingForBottom) {
    return realType === "bottomwear";
  }

  const lookingForTop = normalizedKeywords.some((keyword) =>
    [
      "ao",
      "ao thun",
      "ao phong",
      "ao so mi",
      "ao polo",
      "shirt",
      "t-shirt",
      "top",
      "topwear",
      "polo",
      "hoodie",
      "jacket",
      "sweater",
    ].includes(keyword)
  );

  if (lookingForTop) {
    return realType === "topwear";
  }

  return true;
};
const isColdWeatherProduct = (product) => {
  const text = productText(product);

  const isRainProduct = hasKeyword(text, [
    "áo mưa",
    "ao mua",
    "rain jacket",
    "raincoat",
    "rain coat",
    "waterproof",
    "water-resistant",
    "water resistant",
    "rainy",
    "wet weather",
  ]);

  const isHotProduct = hasKeyword(text, [
    "summer",
    "hot weather",
    "mùa hè",
    "mua he",
    "thoáng mát",
    "thoang mat",
    "short sleeve",
    "áo thun",
    "ao thun",
    "t-shirt",
    "cotton basic",
    "summer cotton",
    "cotton t-shirt",
    "summer top",
  ]);

  if (isRainProduct || isHotProduct) {
    return false;
  }

  return hasKeyword(text, [
    "hoodie",
    "winter hoodie",
    "warm hoodie",
    "áo hoodie",
    "ao hoodie",
    "sweater",
    "coat",
    "winter",
    "cold weather",
    "warm",
    "giữ ấm",
    "giu am",
    "long sleeve",
    "áo dài tay",
    "ao dai tay",
    "mùa đông",
    "mua dong",
    "mùa lạnh",
    "mua lanh",
  ]);
};
const isRainWeatherProduct = (product) => {
  const text = productText(product);

  return hasKeyword(text, [
    "áo mưa",
    "ao mua",
    "áo khoác mưa",
    "ao khoac mua",
    "rain jacket",
    "raincoat",
    "rain coat",
    "waterproof",
    "water-resistant",
    "water resistant",
    "rainy day",
    "rainy days",
    "rainy weather",
    "wet weather",
    "đi mưa",
    "di mua",
    "mùa mưa",
    "mua mua",
    "trời mưa",
    "troi mua",
  ]);
};

const isProductInStock = (product) => {
  // Nếu sản phẩm có quản lý size, bắt buộc phải có ít nhất 1 size còn qty > 0
  if (Array.isArray(product.sizes) && product.sizes.length > 0) {
    return product.sizes.some((item) => Number(item.qty) > 0);
  }

  // Nếu sản phẩm không có size thì mới kiểm tra quantity tổng
  if (typeof product.quantity === "number") {
    return product.quantity > 0;
  }

  return false;
};

const hasSizeInStock = (product, size) => {
  if (!size) return false;
  if (!Array.isArray(product.sizes)) return false;

  return product.sizes.some(
    (item) => item.size === size && Number(item.qty) > 0
  );
};

const getAvailableSizes = (product) => {
  if (!Array.isArray(product.sizes)) return [];

  return product.sizes
    .filter((item) => Number(item.qty) > 0)
    .map((item) => item.size);
};

const getProductGroup = (product) => {
  const text = productText(product);

  if (
    text.includes("bottomwear") ||
    text.includes("quan") ||
    text.includes("pants") ||
    text.includes("jeans") ||
    text.includes("trousers")
  ) {
    return "bottomwear";
  }

  if (text.includes("dress") || text.includes("vay") || text.includes("dam")) {
    return "dress";
  }

  if (
    text.includes("shoes") ||
    text.includes("giay") ||
    text.includes("sneaker") ||
    text.includes("sandal")
  ) {
    return "shoes";
  }

  if (text.includes("bag") || text.includes("tui") || text.includes("balo")) {
    return "bag";
  }

  if (
    text.includes("topwear") ||
    text.includes("ao") ||
    text.includes("shirt") ||
    text.includes("t-shirt") ||
    text.includes("top") ||
    text.includes("hoodie")
  ) {
    return "topwear";
  }

  return "other";
};

const scoreProduct = (product, criteria) => {
  const text = productText(product);
  let score = 0;
  const reasons = [];

  if (criteria.categoryKeywords.length > 0) {
    if (hasKeyword(text, criteria.categoryKeywords)) {
      score += 5;
      reasons.push("phù hợp loại sản phẩm");
    }
  }

  if (criteria.genderKeywords.length > 0) {
    if (matchGender(product, criteria)) {
      score += 4;
      reasons.push("phù hợp đối tượng");
    } else {
      score -= 8;
    }
  }

  if (criteria.colorKeywords.length > 0) {
    if (hasKeyword(text, criteria.colorKeywords)) {
      score += 2;
      reasons.push("phù hợp màu sắc");
    }
  }

  if (criteria.contextKeywords.length > 0) {
    if (hasKeyword(text, criteria.contextKeywords)) {
      score += 2;
      reasons.push("phù hợp ngữ cảnh sử dụng");
    }
  }

  if (criteria.maxPrice) {
    if (Number(product.price) <= criteria.maxPrice) {
      score += 3;
      reasons.push("phù hợp ngân sách");
    } else {
      score -= 5;
    }
  }

  if (criteria.size) {
    if (hasSizeInStock(product, criteria.size)) {
      score += 5;
      reasons.push(`còn size ${criteria.size}`);
    } else {
      score -= 8;
    }
  }

  if (isProductInStock(product)) {
    score += 3;
    reasons.push("còn hàng");
  } else {
    score -= 10;
  }

  if (product.bestseller) {
    score += 1;
    reasons.push("sản phẩm bán chạy");
  }

  return { product, score, reasons };
};

const simplifyProduct = (product) => {
  return {
    _id: product._id,
    name: product.name,
    description: product.description,
    price: product.price,
    image: product.image,
    category: product.category,
    subCategory: product.subCategory,
    bestseller: product.bestseller,
    quantity: product.quantity,
    sizes: product.sizes,
    availableSizes: getAvailableSizes(product),
  };
};

const diversifyProducts = (scoredItems = [], limit = 6, options = {}) => {
  const {
    strictName = false,
    maxSameName = 2,
    maxSameGroup = 2,
    preferBalancedOutfit = false,
  } = options;

  const selected = [];
  const usedNames = new Map();
  const usedGroups = new Map();

  if (preferBalancedOutfit) {
    const groupOrder = ["topwear", "bottomwear", "dress", "shoes", "bag", "other"];

    for (const group of groupOrder) {
      const found = scoredItems.find((item) => {
        const product = item.product;
        const productGroup = getProductGroup(product);
        const nameKey = normalizeText(product.name || "");
        const nameCount = usedNames.get(nameKey) || 0;

        if (productGroup !== group) return false;
        if (strictName && nameCount >= 1) return false;
        if (!strictName && nameCount >= maxSameName) return false;

        return true;
      });

      if (found) {
        const product = found.product;
        const nameKey = normalizeText(product.name || "");
        const productGroup = getProductGroup(product);

        selected.push(found);
        usedNames.set(nameKey, (usedNames.get(nameKey) || 0) + 1);
        usedGroups.set(productGroup, (usedGroups.get(productGroup) || 0) + 1);

        if (selected.length >= limit) {
          return selected;
        }
      }
    }
  }

  for (const item of scoredItems) {
    const product = item.product;

    const nameKey = normalizeText(product.name || "");
    const groupKey = getProductGroup(product);

    const nameCount = usedNames.get(nameKey) || 0;
    const groupCount = usedGroups.get(groupKey) || 0;

    const exists = selected.find(
      (selectedItem) =>
        String(selectedItem.product._id) === String(product._id)
    );

    if (exists) continue;

    if (strictName && nameCount >= 1) continue;
    if (!strictName && nameCount >= maxSameName) continue;
    if (groupCount >= maxSameGroup) continue;

    selected.push(item);
    usedNames.set(nameKey, nameCount + 1);
    usedGroups.set(groupKey, groupCount + 1);

    if (selected.length >= limit) break;
  }

  return selected;
};

const findRecommendedProducts = async (criteria) => {
  const baseQuery = {};

  if (criteria.intent === "bestseller") {
    baseQuery.bestseller = true;
  }

  if (criteria.maxPrice) {
    baseQuery.price = { $lte: criteria.maxPrice };
  }
const products = await productModel.find(baseQuery).limit(100);

let scoredProducts = products
  .filter((product) => isProductInStock(product))
  .filter((product) => matchGender(product, criteria))
  .filter((product) => {
    if (
      criteria.intent === "weather_advice" &&
      criteria.weatherType === "cold"
    ) {
      return isColdWeatherProduct(product);
    }

    if (
      criteria.intent === "weather_advice" &&
      criteria.weatherType === "rain"
    ) {
      return isRainWeatherProduct(product);
    }

    return matchCategoryKeywords(product, criteria);
  })
  .filter(
    (product) => !criteria.size || hasSizeInStock(product, criteria.size)
  )
  .map((product) => scoreProduct(product, criteria))
  .filter((item) => item.score > 0)
  .sort((a, b) => b.score - a.score);

const isOutfitLike = [
  "outfit_advice",
  "weather_advice",
  "style_consultation",
].includes(criteria.intent);

scoredProducts = diversifyProducts(
  scoredProducts,
  isOutfitLike ? 4 : 6,
  {
    strictName: isOutfitLike,
    maxSameName: isOutfitLike ? 1 : 2,
    maxSameGroup: isOutfitLike ? 1 : 3,
    preferBalancedOutfit: isOutfitLike,
  }
);

if (scoredProducts.length === 0) {
  const fallbackProducts = await productModel
    .find(criteria.maxPrice ? { price: { $lte: criteria.maxPrice } } : {})
    .sort({ bestseller: -1, date: -1 })
    .limit(40);

  const fallbackScoredProducts = fallbackProducts
    .filter((product) => isProductInStock(product))
    .filter((product) => matchGender(product, criteria))
    .filter((product) => {
      if (
        criteria.intent === "weather_advice" &&
        criteria.weatherType === "cold"
      ) {
        return isColdWeatherProduct(product);
      }

      if (
        criteria.intent === "weather_advice" &&
        criteria.weatherType === "rain"
      ) {
        return isRainWeatherProduct(product);
      }

      return matchCategoryKeywords(product, criteria);
    })
    .filter(
      (product) => !criteria.size || hasSizeInStock(product, criteria.size)
    )
    .map((product) => ({
      product,
      score: 1,
      reasons: ["sản phẩm gợi ý thay thế"],
    }));

  scoredProducts = diversifyProducts(
    fallbackScoredProducts,
    isOutfitLike ? 4 : 6,
    {
      strictName: isOutfitLike,
      maxSameName: isOutfitLike ? 1 : 2,
      maxSameGroup: isOutfitLike ? 1 : 3,
      preferBalancedOutfit: isOutfitLike,
    }
  );
}

return scoredProducts.map((item) => ({
  ...simplifyProduct(item.product),
  matchScore: item.score,
  matchReasons: item.reasons,
}));
};
 

/* =========================================================
   8. REPLY BUILDER
========================================================= */

const buildReply = (message, criteria, products) => {
  if (criteria.intent === "greeting") {
    return "Chào bạn 👋 Mình là CentralFashion AI Stylist. Mình có thể tư vấn phối đồ, chọn size, tìm sản phẩm theo ngân sách và gợi ý món phù hợp với phong cách của bạn. Hôm nay bạn muốn tìm outfit hay sản phẩm nào?";
  }

  if (criteria.intent === "thanks") {
    return "Rất vui được hỗ trợ bạn 😊 Nếu cần tìm sản phẩm, chọn size hoặc phối đồ theo dịp sử dụng, bạn cứ nhắn cho mình nhé.";
  }

  if (criteria.intent === "shipping_policy") {
    return "Có nhé. CentralFashion hỗ trợ giao hàng tận nơi sau khi bạn đặt hàng thành công. Bạn chỉ cần chọn sản phẩm, thêm vào giỏ hàng, nhập thông tin nhận hàng và hoàn tất đặt hàng. Hệ thống sẽ ghi nhận đơn và xử lý giao đến địa chỉ bạn cung cấp.";
  }

  if (criteria.intent === "payment_policy") {
    return "CentralFashion hỗ trợ thanh toán theo các phương thức mà hệ thống đang tích hợp. Bạn có thể chọn phương thức phù hợp ở bước thanh toán khi đặt hàng.";
  }

  if (criteria.intent === "return_policy") {
    return "Nếu sản phẩm không vừa size hoặc có vấn đề cần hỗ trợ, bạn nên liên hệ shop/admin để được kiểm tra điều kiện đổi trả. Khi đổi size, bạn nên giữ sản phẩm còn nguyên trạng và cung cấp thông tin đơn hàng để được xử lý nhanh hơn.";
  }

  if (criteria.intent === "weather_advice") {
    if (criteria.weatherType === "hot") {
      if (products.length === 0) {
        return "Trời nóng bạn nên ưu tiên trang phục cotton, form thoải mái, màu sáng và thoáng khí. Hiện tại shop chưa có nhiều sản phẩm đúng tiêu chí này còn hàng, bạn có thể thử tìm áo thun hoặc áo phông để mình lọc kỹ hơn.";
      }

      return "Trời nóng bạn nên ưu tiên trang phục chất liệu cotton, form vừa hoặc hơi rộng, màu sáng và thoáng khí. Mình gợi ý một số sản phẩm nhẹ, dễ mặc và phù hợp để mặc hằng ngày hoặc đi chơi.";
    }

    if (criteria.weatherType === "cold") {
      if (products.length === 0) {
        return "Trời lạnh bạn nên ưu tiên áo khoác, hoodie, sweater hoặc áo dài tay để giữ ấm tốt hơn. Hiện tại shop chưa có nhiều sản phẩm giữ ấm phù hợp hoặc còn hàng, nên mình chưa gợi ý sản phẩm cụ thể để tránh tư vấn sai.";
      }

      return "Trời lạnh bạn nên ưu tiên trang phục dày hơn, dễ phối lớp và có khả năng giữ ấm tốt. Mình gợi ý một số lựa chọn phù hợp để bạn tham khảo.";
    }

    if (criteria.weatherType === "rain") {
      if (products.length === 0) {
        return "Khi trời mưa, bạn nên ưu tiên áo mưa, áo khoác chống nước hoặc trang phục gọn gàng, dễ di chuyển. Hiện tại shop chưa tìm thấy sản phẩm phù hợp còn hàng nên mình chưa gợi ý sản phẩm cụ thể.";
      }

      return "Khi trời mưa, bạn nên ưu tiên áo mưa hoặc áo khoác chống nước để hạn chế bị ướt, kết hợp với quần dài hoặc trang phục gọn gàng để dễ di chuyển. Mình gợi ý các sản phẩm phù hợp với thời tiết mưa bên dưới để bạn tham khảo.";
    }


    return "Mình sẽ gợi ý một số sản phẩm phù hợp với tình huống thời tiết bạn vừa chia sẻ.";
  }

  if (criteria.intent === "style_consultation") {
  return "Được chứ 😊 Mình có thể tư vấn quần áo, phối outfit, chọn size và gợi ý sản phẩm phù hợp cho bạn. Trước tiên, bạn muốn mình tư vấn theo dịp nào: đi chơi, đi làm, đi tiệc hay mặc hằng ngày? Nếu có ngân sách, màu sắc hoặc size mong muốn thì bạn nói thêm để mình lọc sát hơn nhé.";
}

  if (criteria.intent === "unknown") {
    return "Mình hiểu rồi. Bạn có thể nói rõ hơn một chút về nhu cầu của bạn không? Ví dụ: bạn muốn tìm đồ đi chơi, đi làm, mặc cho trời nóng, cần chọn size hay muốn mua sản phẩm trong khoảng giá nào?";
  }

  if (criteria.intent === "size_advice") {
    const { height, weight } = extractHeightWeight(message);
    const size = suggestSize(height, weight);

    if (size) {
      return `Dựa trên chiều cao và cân nặng bạn cung cấp, mình gợi ý bạn có thể tham khảo size ${size}. Nếu bạn thích mặc vừa người thì chọn size ${size}, còn nếu thích rộng thoải mái hơn có thể tăng thêm 1 size. Mình cũng gợi ý thêm một số sản phẩm còn size ${size} để bạn tham khảo.`;
    }

    return "Bạn cho mình biết thêm chiều cao và cân nặng nhé. Ví dụ: Tôi cao 1m70 nặng 65kg nên mặc size gì?";
  }

  if (products.length === 0) {
    return "Mình chưa tìm thấy sản phẩm phù hợp hoàn toàn với nhu cầu này. Bạn có thể nói rõ hơn loại sản phẩm, ngân sách, màu sắc hoặc size mong muốn không?";
  }

  if (criteria.intent === "bestseller") {
    return `Mình gợi ý cho bạn ${products.length} sản phẩm bán chạy nổi bật tại CentralFashion.`;
  }

  if (criteria.intent === "outfit_advice") {
  if (hasAnyPhrase(criteria.rawText, VIETNAMESE_KEYWORDS.outfitGoingOut)) {
    if (products.length === 0) {
      return "Nếu đi chơi hoặc đi cafe, bạn nên chọn trang phục thoải mái, gọn gàng và dễ vận động. Bạn có thể thử nói rõ hơn như áo nam, áo nữ, quần nam hoặc ngân sách mong muốn để mình lọc sản phẩm sát hơn nhé.";
    }

    if (products.length <= 2) {
      return "Nếu đi chơi hoặc đi cafe, mình gợi ý bạn chọn outfit đơn giản, thoải mái và dễ phối. Hiện tại shop chưa có quá nhiều lựa chọn khớp hoàn toàn với tiêu chí này, nên mình gợi ý trước những sản phẩm phù hợp nhất đang còn hàng. Bạn có thể nói thêm nam/nữ, size hoặc ngân sách để mình lọc kỹ hơn.";
    }

    return "Nếu đi chơi hoặc đi cafe, bạn có thể chọn outfit theo hướng thoải mái nhưng vẫn gọn gàng: áo cotton hoặc áo casual phối cùng quần dài, jogger hoặc váy nhẹ tùy phong cách. Mình gợi ý các sản phẩm bên dưới vì dễ mặc, dễ phối và phù hợp với hoạt động hằng ngày.";
  }

  if (hasAnyPhrase(criteria.rawText, VIETNAMESE_KEYWORDS.outfitWork)) {
    if (products.length === 0) {
      return "Với môi trường đi làm hoặc công sở, bạn nên ưu tiên trang phục gọn gàng, lịch sự và dễ phối. Hiện tại shop chưa có nhiều sản phẩm phù hợp còn hàng, bạn có thể thử tìm quần nam, áo sơ mi hoặc áo polo để mình lọc rõ hơn.";
    }

    return "Với môi trường đi làm hoặc công sở, bạn nên ưu tiên trang phục gọn gàng, lịch sự và dễ phối. Các item như quần tây, áo sơ mi, áo polo hoặc trang phục smart-casual sẽ giúp tổng thể nhìn chỉn chu hơn.";
  }

  if (hasAnyPhrase(criteria.rawText, VIETNAMESE_KEYWORDS.outfitParty)) {
    if (products.length === 0) {
      return "Nếu đi tiệc, bạn nên chọn trang phục có điểm nhấn hơn một chút, form đẹp và phù hợp hoàn cảnh. Hiện tại shop chưa có nhiều sản phẩm đi tiệc còn hàng, bạn có thể thử tìm váy nữ hoặc đầm nữ để mình lọc sát hơn.";
    }

    return "Nếu đi tiệc, bạn nên chọn trang phục có điểm nhấn hơn một chút, form đẹp và phù hợp hoàn cảnh. Các mẫu váy, đầm hoặc item thanh lịch bên dưới sẽ là lựa chọn phù hợp để bạn tham khảo.";
  }

  return "Mình sẽ gợi ý một số sản phẩm phù hợp với nhu cầu của bạn. Bạn có thể nói thêm dịp sử dụng, giới tính, size hoặc ngân sách để mình lọc sát hơn nhé.";
}

  if (criteria.maxPrice) {
    if (products.length <= 2) {
      return `Hiện tại shop còn khá ít sản phẩm khớp hoàn toàn với nhu cầu của bạn trong mức giá dưới ${formatCurrency(criteria.maxPrice)}. Mình gợi ý trước ${products.length} sản phẩm phù hợp nhất đang còn hàng. Bạn có thể mở rộng ngân sách, chọn thêm màu/size khác hoặc nói rõ phong cách mong muốn để mình tìm thêm lựa chọn.`;
    }

    return `Mình tìm thấy ${products.length} sản phẩm phù hợp với nhu cầu của bạn trong mức giá dưới ${formatCurrency(criteria.maxPrice)}.`;
  }

  return `Mình tìm thấy ${products.length} sản phẩm phù hợp với nhu cầu mua sắm của bạn.`;
};

/* =========================================================
   9. SAVE CONVERSATION
========================================================= */

const saveConversation = async ({
  sessionId,
  userId,
  userMessage,
  botReply,
  intent,
  products,
}) => {
  const productSnapshots = products.map((product) => ({
    productId: product._id,
    name: product.name,
    price: product.price,
    image: product.image,
    category: product.category,
    subCategory: product.subCategory,
  }));

  await chatModel.findOneAndUpdate(
    { sessionId },
    {
      $set: {
        userId: userId || null,
        lastIntent: intent,
      },
      $push: {
        messages: {
          $each: [
            {
              sender: "user",
              text: userMessage,
              intent,
              products: [],
            },
            {
              sender: "bot",
              text: botReply,
              intent,
              products: productSnapshots,
            },
          ],
        },
      },
    },
    {
      upsert: true,
      new: true,
    }
  );
};

/* =========================================================
   10. CONTROLLERS
========================================================= */

export const sendChatbotMessage = async (req, res) => {
  try {
    const { message, sessionId, userId } = req.body;

    if (!message || !message.trim()) {
      return res.json({
        success: false,
        reply: "Bạn vui lòng nhập nội dung cần tư vấn nhé.",
        products: [],
      });
    }

    const currentSessionId = sessionId || randomUUID();
    const criteria = extractCriteria(message);

    if (criteria.intent === "size_advice" && !criteria.size) {
      const { height, weight } = extractHeightWeight(message);
      const suggestedSize = suggestSize(height, weight);

      if (suggestedSize) {
        criteria.size = suggestedSize;
      }
    }

    let products = [];

    const shouldRecommendProducts = [
      "product_recommendation",
      "bestseller",
      "outfit_advice",
      "size_advice",
      "weather_advice",
    ].includes(criteria.intent);

    if (shouldRecommendProducts) {
      products = await findRecommendedProducts(criteria);
    }

    const reply = buildReply(message, criteria, products);

    await saveConversation({
      sessionId: currentSessionId,
      userId,
      userMessage: message,
      botReply: reply,
      intent: criteria.intent,
      products,
    });

    return res.json({
      success: true,
      sessionId: currentSessionId,
      intent: criteria.intent,
      criteria,
      reply,
      products,
    });
  } catch (error) {
    console.log("Chatbot error:", error);

    return res.json({
      success: false,
      reply: "Xin lỗi, chatbot đang gặp lỗi xử lý. Bạn thử lại sau nhé.",
      products: [],
    });
  }
};

export const getChatHistory = async (req, res) => {
  try {
    const { sessionId } = req.params;

    const conversation = await chatModel.findOne({ sessionId });

    if (!conversation) {
      return res.json({
        success: true,
        messages: [],
      });
    }

    return res.json({
      success: true,
      sessionId,
      messages: conversation.messages,
    });
  } catch (error) {
    return res.json({
      success: false,
      message: error.message,
    });
  }
};

export const clearChatHistory = async (req, res) => {
  try {
    const { sessionId } = req.params;

    await chatModel.deleteOne({ sessionId });

    return res.json({
      success: true,
      message: "Đã xóa lịch sử chat.",
    });
  } catch (error) {
    return res.json({
      success: false,
      message: error.message,
    });
  }
};