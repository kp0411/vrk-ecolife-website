
import fs from "node:fs";

const slug = "ecomix-npk";

const data = {
  en: {
    type: "Microbial consortium",
    intro: "A liquid microbial consortium supporting balanced NPK nutrition and soil fertility.",
    overview: [
      "EcoMix-NPK contains nitrogen-fixing, phosphorus-solubilizing and potassium-mobilizing bacteria.",
      "The microbial consortium supports nutrient availability, root development, soil microbial activity and healthy crop growth."
    ],
    benefits: [
      "Supports balanced NPK nutrition",
      "Improves soil microbial activity",
      "Supports root development",
      "Enhances nutrient availability",
      "Supports soil fertility",
      "Promotes healthy crop growth"
    ],
    technical: "Technical Information",
    functions: "Microbial Functions",
    mode: "Mode of Action",
    application: "Application Guidelines",
    headers: ["Parameter", "Details"],
    rows: [
      ["Product type", "Microbial consortium"],
      ["Formulation", "Liquid"],
      ["Nitrogen", "Nitrogen-fixing bacteria"],
      ["Phosphorus", "Phosphorus-solubilizing bacteria"],
      ["Potassium", "Potassium-mobilizing bacteria"]
    ],
    functionHeaders: ["Component", "Function"],
    functionRows: [
      ["Nitrogen-fixing bacteria", "Support nitrogen availability"],
      ["Phosphorus-solubilizing bacteria", "Improve phosphorus availability"],
      ["Potassium-mobilizing bacteria", "Support potassium availability"]
    ],
    flow: [
      "Beneficial microbial activity",
      "Improved nutrient availability",
      "Enhanced root nutrient absorption",
      "Balanced crop nutrition"
    ],
    dosage: "Follow the approved product label or consult the VRK Ecolife technical team."
  },

  hi: {
    type: "सूक्ष्मजीव मिश्रण",
    intro: "संतुलित NPK पोषण और मिट्टी की उर्वरता के लिए तरल सूक्ष्मजीव मिश्रण।",
    overview: [
      "EcoMix-NPK में नाइट्रोजन स्थिरीकरण, फॉस्फोरस घुलनशील बनाने और पोटाश उपलब्ध कराने वाले लाभकारी बैक्टीरिया होते हैं।",
      "यह मिश्रण पोषक तत्वों की उपलब्धता, जड़ों के विकास और मिट्टी की जैविक गतिविधि में सहायक है।"
    ],
    benefits: [
      "संतुलित NPK पोषण",
      "मिट्टी की जैविक गतिविधि में सुधार",
      "जड़ों के विकास में सहायक",
      "पोषक तत्वों की उपलब्धता बढ़ाता है",
      "मिट्टी की उर्वरता में सहायक",
      "स्वस्थ फसल वृद्धि में सहायक"
    ],
    technical: "तकनीकी जानकारी",
    functions: "सूक्ष्मजीवों के कार्य",
    mode: "कार्यप्रणाली",
    application: "प्रयोग संबंधी दिशानिर्देश",
    headers: ["मापदंड", "विवरण"],
    rows: [
      ["उत्पाद प्रकार", "सूक्ष्मजीव मिश्रण"],
      ["स्वरूप", "तरल"],
      ["नाइट्रोजन", "नाइट्रोजन स्थिरीकरण करने वाले बैक्टीरिया"],
      ["फॉस्फोरस", "फॉस्फोरस घुलनशील बनाने वाले बैक्टीरिया"],
      ["पोटाश", "पोटाश उपलब्ध कराने वाले बैक्टीरिया"]
    ],
    functionHeaders: ["घटक", "कार्य"],
    functionRows: [
      ["नाइट्रोजन स्थिरीकरण", "नाइट्रोजन की उपलब्धता में सहायक"],
      ["फॉस्फोरस घुलनशीलता", "फॉस्फोरस की उपलब्धता बढ़ाना"],
      ["पोटाश उपलब्धता", "पोटाश पोषण में सहायक"]
    ],
    flow: [
      "लाभकारी सूक्ष्मजीव गतिविधि",
      "पोषक तत्वों की उपलब्धता",
      "जड़ों द्वारा पोषक तत्वों का अवशोषण",
      "संतुलित फसल पोषण"
    ],
    dosage: "स्वीकृत उत्पाद लेबल का पालन करें या VRK Ecolife की तकनीकी टीम से संपर्क करें।"
  },

  gu: {
    type: "સૂક્ષ્મજીવોનું મિશ્રણ",
    intro: "સંતુલિત NPK પોષણ અને જમીનની ફળદ્રુપતા માટે પ્રવાહી સૂક્ષ્મજીવ મિશ્રણ.",
    overview: [
      "EcoMix-NPK માં નાઇટ્રોજન સ્થિરીકરણ, ફોસ્ફરસ દ્રાવ્ય બનાવતા અને પોટાશ ઉપલબ્ધ કરાવતા લાભદાયી બેક્ટેરિયા છે.",
      "આ મિશ્રણ પોષક તત્ત્વોની ઉપલબ્ધતા, મૂળના વિકાસ અને જમીનની જૈવિક પ્રવૃત્તિમાં સહાયક છે."
    ],
    benefits: [
      "સંતુલિત NPK પોષણ",
      "જમીનની જૈવિક પ્રવૃત્તિમાં સુધારો",
      "મૂળના વિકાસમાં સહાયક",
      "પોષક તત્ત્વોની ઉપલબ્ધતા વધારે છે",
      "જમીનની ફળદ્રુપતામાં સહાયક",
      "તંદુરસ્ત પાક વૃદ્ધિમાં સહાયક"
    ],
    technical: "તકનીકી માહિતી",
    functions: "સૂક્ષ્મજીવોના કાર્યો",
    mode: "કાર્યપદ્ધતિ",
    application: "વપરાશ માટે માર્ગદર્શન",
    headers: ["પરિમાણ", "વિગતો"],
    rows: [
      ["ઉત્પાદન પ્રકાર", "સૂક્ષ્મજીવ મિશ્રણ"],
      ["સ્વરૂપ", "પ્રવાહી"],
      ["નાઇટ્રોજન", "નાઇટ્રોજન સ્થિરીકરણ કરતા બેક્ટેરિયા"],
      ["ફોસ્ફરસ", "ફોસ્ફરસ દ્રાવ્ય બનાવતા બેક્ટેરિયા"],
      ["પોટાશ", "પોટાશ ઉપલબ્ધ કરાવતા બેક્ટેરિયા"]
    ],
    functionHeaders: ["ઘટક", "કાર્ય"],
    functionRows: [
      ["નાઇટ્રોજન સ્થિરીકરણ", "નાઇટ્રોજનની ઉપલબ્ધતામાં સહાયક"],
      ["ફોસ્ફરસ દ્રાવ્યતા", "ફોસ્ફરસની ઉપલબ્ધતા વધારવી"],
      ["પોટાશ ઉપલબ્ધતા", "પોટાશ પોષણમાં સહાયક"]
    ],
    flow: [
      "લાભદાયી સૂક્ષ્મજીવ પ્રવૃત્તિ",
      "પોષક તત્ત્વોની ઉપલબ્ધતા",
      "મૂળ દ્વારા પોષક તત્ત્વોનું શોષણ",
      "સંતુલિત પાક પોષણ"
    ],
    dosage: "મંજૂર ઉત્પાદન લેબલનું પાલન કરો અથવા VRK Ecolife ની તકનીકી ટીમનો સંપર્ક કરો."
  },

  mr: {
    type: "सूक्ष्मजीवांचे मिश्रण",
    intro: "संतुलित NPK पोषण आणि जमिनीच्या सुपीकतेसाठी द्रवरूप सूक्ष्मजीव मिश्रण.",
    overview: [
      "EcoMix-NPK मध्ये नत्र स्थिरीकरण करणारे, स्फुरद विरघळवणारे आणि पालाश उपलब्ध करणारे उपयुक्त जिवाणू आहेत.",
      "हे मिश्रण अन्नद्रव्यांची उपलब्धता, मुळांची वाढ आणि जमिनीतील जैविक क्रियांना सहाय्य करते."
    ],
    benefits: [
      "संतुलित NPK पोषण",
      "जमिनीतील जैविक क्रियांमध्ये सुधारणा",
      "मुळांच्या वाढीस सहाय्य",
      "अन्नद्रव्यांची उपलब्धता वाढवते",
      "जमिनीच्या सुपीकतेस सहाय्य",
      "निरोगी पीक वाढीस सहाय्य"
    ],
    technical: "तांत्रिक माहिती",
    functions: "सूक्ष्मजीवांची कार्ये",
    mode: "कार्यपद्धती",
    application: "वापरासाठी मार्गदर्शन",
    headers: ["घटक", "तपशील"],
    rows: [
      ["उत्पादन प्रकार", "सूक्ष्मजीव मिश्रण"],
      ["स्वरूप", "द्रवरूप"],
      ["नत्र", "नत्र स्थिरीकरण करणारे जिवाणू"],
      ["स्फुरद", "स्फुरद विरघळवणारे जिवाणू"],
      ["पालाश", "पालाश उपलब्ध करणारे जिवाणू"]
    ],
    functionHeaders: ["घटक", "कार्य"],
    functionRows: [
      ["नत्र स्थिरीकरण", "नत्र उपलब्धतेस सहाय्य"],
      ["स्फुरद विद्राव्यता", "स्फुरद उपलब्धता वाढवणे"],
      ["पालाश उपलब्धता", "पालाश पोषणास सहाय्य"]
    ],
    flow: [
      "उपयुक्त सूक्ष्मजीव क्रिया",
      "अन्नद्रव्यांची उपलब्धता",
      "मुळांद्वारे अन्नद्रव्यांचे शोषण",
      "संतुलित पीक पोषण"
    ],
    dosage: "मान्यताप्राप्त उत्पादन लेबलचे पालन करा किंवा VRK Ecolife च्या तांत्रिक टीमशी संपर्क साधा."
  }
};

const read = path =>
  JSON.parse(fs.readFileSync(path, "utf8"));

const write = (path, value) =>
  fs.writeFileSync(
    path,
    JSON.stringify(value, null, 2) + "\n",
    "utf8"
  );

const contentPath = "src/data/product-content.json";
const cataloguePath = "src/data/products.json";

const content = read(contentPath);
const catalogue = read(cataloguePath);

const product = catalogue.find(p => p.slug === slug);
const staticProduct = content.products[slug];

if (!product || !staticProduct) {
  throw new Error("EcoMix-NPK entry not found");
}

for (const [lang, t] of Object.entries(data)) {
  const path = `src/data/product-details/${lang}.json`;
  const details = read(path);

  details[slug] = {
    type: t.type,
    intro: t.intro,
    overview: t.overview,
    benefits: t.benefits.map(text => ({ t: text })),
    sections: [
      {
        h: t.technical,
        web: true,
        table: [t.headers, ...t.rows]
      },
      {
        h: t.functions,
        web: true,
        table: [t.functionHeaders, ...t.functionRows]
      },
      {
        h: t.mode,
        web: true,
        flow: t.flow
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

  staticProduct.type[lang] = t.type;
  staticProduct.description[lang] = t.intro;
  staticProduct.benefits[lang] = t.benefits;
  staticProduct.draft = true;

  write(path, details);
  console.log(`UPDATED EcoMix-NPK: ${lang}`);
}

product.short_description = data.en.intro;
product.description = data.en.overview.join("\n\n");
product.benefits = data.en.benefits;
product.dosage = data.en.dosage;

write(contentPath, content);
write(cataloguePath, catalogue);

console.log("EcoMix-NPK successfully updated.");
