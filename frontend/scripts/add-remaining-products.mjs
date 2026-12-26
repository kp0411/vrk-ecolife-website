
import fs from "node:fs";

const languages = ["en", "hi", "gu", "mr"];

const products = [
  ["ecobuilt-fe", "EcoBUILT-Fe"],
  ["ecofast", "EcoFAST"],
  ["ecoshield", "EcoSHIELD"],
  ["econema", "EcoNEMA"],
  ["ecomix-npk", "EcoMix-NPK"]
];

const translations = {
  en: {
    type: "Agricultural biological product",
    intro: "Agricultural product from VRK Ecolife.",
    overview: "Part of the VRK Ecolife agricultural product range.",
    technical: "Technical Information",
    parameter: "Parameter",
    details: "Details",
    product: "Product name",
    composition: "Composition",
    pending: "Refer to the approved product specification.",
    application: "Application Guidelines",
    dosage: "Consult the VRK Ecolife technical team for approved application methods and dosage."
  },
  hi: {
    type: "जैविक कृषि उत्पाद",
    intro: "VRK Ecolife का कृषि उत्पाद।",
    overview: "VRK Ecolife की कृषि उत्पाद श्रृंखला का हिस्सा।",
    technical: "तकनीकी जानकारी",
    parameter: "मापदंड",
    details: "विवरण",
    product: "उत्पाद का नाम",
    composition: "संरचना",
    pending: "स्वीकृत उत्पाद विनिर्देश देखें।",
    application: "प्रयोग संबंधी दिशानिर्देश",
    dosage: "प्रयोग विधि और मात्रा के लिए VRK Ecolife की तकनीकी टीम से संपर्क करें।"
  },
  gu: {
    type: "જૈવિક કૃષિ ઉત્પાદન",
    intro: "VRK Ecolife નું કૃષિ ઉત્પાદન.",
    overview: "VRK Ecolife ની કૃષિ ઉત્પાદન શ્રેણીનો ભાગ.",
    technical: "તકનીકી માહિતી",
    parameter: "પરિમાણ",
    details: "વિગતો",
    product: "ઉત્પાદનનું નામ",
    composition: "સંરચના",
    pending: "મંજૂર ઉત્પાદનની વિશિષ્ટતાઓ જુઓ.",
    application: "વપરાશ માટે માર્ગદર્શન",
    dosage: "વપરાશની પદ્ધતિ અને માત્રા માટે VRK Ecolife ની તકનીકી ટીમનો સંપર્ક કરો."
  },
  mr: {
    type: "जैविक कृषी उत्पादन",
    intro: "VRK Ecolife चे कृषी उत्पादन.",
    overview: "VRK Ecolife च्या कृषी उत्पादन श्रेणीचा भाग.",
    technical: "तांत्रिक माहिती",
    parameter: "घटक",
    details: "तपशील",
    product: "उत्पादनाचे नाव",
    composition: "संघटन",
    pending: "मान्यताप्राप्त उत्पादन तपशील पहा.",
    application: "वापरासाठी मार्गदर्शन",
    dosage: "वापरण्याची पद्धत आणि मात्रा यासाठी VRK Ecolife च्या तांत्रिक टीमशी संपर्क साधा."
  }
};

const read = path =>
  JSON.parse(fs.readFileSync(path, "utf8"));

const write = (path, data) =>
  fs.writeFileSync(
    path,
    JSON.stringify(data, null, 2) + "\n",
    "utf8"
  );

const cataloguePath = "src/data/products.json";
const contentPath = "src/data/product-content.json";

const catalogue = read(cataloguePath);
const content = read(contentPath);

const detailFiles = Object.fromEntries(
  languages.map(lang => [
    lang,
    read(`src/data/product-details/${lang}.json`)
  ])
);

for (const [slug, name] of products) {
  const product = catalogue.find(p => p.slug === slug);

  if (!product) {
    throw new Error(`Missing product: ${slug}`);
  }

  const localized = {
    file: name,
    subtitle: "",
    type: {},
    description: {},
    benefits: {},
    draft: true
  };

  for (const lang of languages) {
    const t = translations[lang];

    localized.type[lang] = t.type;
    localized.description[lang] = `${name}. ${t.intro}`;
    localized.benefits[lang] = [];

    detailFiles[lang][slug] ??= {
      type: t.type,
      intro: `${name}. ${t.intro}`,
      overview: [`${name}. ${t.overview}`],
      benefits: [],
      sections: [
        {
          h: t.technical,
          web: true,
          table: [
            [t.parameter, t.details],
            [t.product, name],
            [t.composition, t.pending]
          ]
        },
        {
          h: t.application,
          web: true,
          list: [t.dosage]
        }
      ],
      dosageNote: t.dosage,
      dosageNotePdf: t.dosage
    };
  }

  content.products[slug] ??= localized;

  product.short_description ||= localized.description.en;
  product.description ||= localized.description.en;
  product.dosage ||= translations.en.dosage;

  const imageFolder = "public/images/products";
  const images = fs.readdirSync(imageFolder);

  const image = images.find(file =>
    file.replace(/\.[^.]+$/, "").toLowerCase() === slug
  );

  if (image && !product.image_url) {
    product.image_url = `/images/products/${image}`;
  }

  console.log(`UPDATED: ${name}`);
}

write(cataloguePath, catalogue);
write(contentPath, content);

for (const lang of languages) {
  write(
    `src/data/product-details/${lang}.json`,
    detailFiles[lang]
  );
}

console.log("\n20 multilingual product entries prepared.");
console.log("Existing product IDs and categories preserved.");
console.log("PDF downloads remain disabled pending approval.");
