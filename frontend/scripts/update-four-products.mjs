
import fs from "node:fs";

const languages = ["en", "hi", "gu", "mr"];

const products = {
  "ecobuilt-fe": {
    name: "EcoBUILT-Fe",
    packs: ["1 L", "5 L"],
    dose: "1 L/acre",
    organism: "Thiobacillus ferrooxidans",
    en: [
      "Iron-solubilizing biofertilizer",
      "A microbial formulation designed to improve iron availability and support healthy green foliage.",
      "EcoBUILT-Fe contains iron-solubilizing bacteria identified in the company brochure as Thiobacillus ferrooxidans. It supports the conversion of poorly available soil iron into forms accessible to plants.",
      "Improved iron nutrition supports chlorophyll formation, photosynthesis and healthy plant growth.",
      [
        "Supports iron availability",
        "Helps address iron-related chlorosis",
        "Supports chlorophyll formation",
        "Promotes healthy green foliage",
        "Supports photosynthesis",
        "Supports soil microbial activity"
      ],
      "Iron solubilization and plant nutrition"
    ],
    hi: [
      "आयरन घुलनशील जैव उर्वरक",
      "आयरन की उपलब्धता और पौधों की हरियाली बढ़ाने वाला सूक्ष्मजीव उत्पाद।",
      "EcoBUILT-Fe में Thiobacillus ferrooxidans नामक आयरन घुलनशील जीवाणु होते हैं, जो मिट्टी में आयरन की उपलब्धता बढ़ाने में सहायक हैं।",
      "बेहतर आयरन पोषण क्लोरोफिल निर्माण, प्रकाश संश्लेषण और पौधों की स्वस्थ वृद्धि में सहायक है।",
      [
        "आयरन की उपलब्धता बढ़ाता है",
        "आयरन की कमी से होने वाले पीलेपन में सहायक",
        "क्लोरोफिल निर्माण में सहायक",
        "पत्तियों की हरियाली बनाए रखता है",
        "प्रकाश संश्लेषण में सहायक",
        "मिट्टी की जैविक गतिविधि में सहायक"
      ],
      "आयरन की उपलब्धता और पौध पोषण"
    ],
    gu: [
      "આયર્ન દ્રાવ્ય જૈવિક ખાતર",
      "આયર્નની ઉપલબ્ધતા અને છોડની હરિયાળી માટે સૂક્ષ્મજીવ આધારિત ઉત્પાદન.",
      "EcoBUILT-Fe માં Thiobacillus ferrooxidans નામના આયર્ન દ્રાવ્ય બેક્ટેરિયા છે, જે જમીનમાં આયર્નની ઉપલબ્ધતા વધારવામાં મદદ કરે છે.",
      "યોગ્ય આયર્ન પોષણ હરિતદ્રવ્ય નિર્માણ, પ્રકાશસંશ્લેષણ અને છોડની તંદુરસ્ત વૃદ્ધિમાં સહાયક છે.",
      [
        "આયર્નની ઉપલબ્ધતા વધારે છે",
        "આયર્નની ઊણપથી થતા પીળાશમાં સહાયક",
        "હરિતદ્રવ્ય નિર્માણમાં સહાયક",
        "પાંદડાની હરિયાળી જાળવે છે",
        "પ્રકાશસંશ્લેષણમાં સહાયક",
        "જમીનની જૈવિક પ્રવૃત્તિમાં સહાયક"
      ],
      "આયર્નની ઉપલબ્ધતા અને છોડનું પોષણ"
    ],
    mr: [
      "लोह विद्राव्य जैवखत",
      "लोहाची उपलब्धता आणि पानांची हिरवळ वाढवण्यासाठी सूक्ष्मजीव उत्पादन.",
      "EcoBUILT-Fe मध्ये Thiobacillus ferrooxidans नावाचे लोह विद्राव्य जिवाणू आहेत, जे जमिनीतील लोह उपलब्ध होण्यास मदत करतात.",
      "योग्य लोह पोषण हरितद्रव्य निर्मिती, प्रकाशसंश्लेषण आणि वनस्पतींच्या निरोगी वाढीस सहाय्य करते.",
      [
        "लोहाची उपलब्धता वाढवते",
        "लोहाच्या कमतरतेमुळे होणाऱ्या पिवळेपणात सहाय्य",
        "हरितद्रव्य निर्मितीस सहाय्य",
        "पानांची हिरवळ टिकवते",
        "प्रकाशसंश्लेषणास सहाय्य",
        "जमिनीतील जैविक क्रियांना सहाय्य"
      ],
      "लोहाची उपलब्धता आणि वनस्पती पोषण"
    ]
  },

  "ecofast": {
    name: "EcoFAST",
    en: [
      "Organic residue decomposer",
      "A biological formulation for crop residue decomposition and organic nutrient recycling.",
      "EcoFAST is designed to support the biological breakdown of agricultural crop residues and organic materials.",
      "Residue decomposition contributes to the recycling of organic carbon and nutrients within the soil.",
      [
        "Supports crop residue decomposition",
        "Promotes organic matter recycling",
        "Supports soil carbon management",
        "Supports nutrient recycling",
        "Assists agricultural residue management"
      ],
      "Biological decomposition of organic residues"
    ],
    hi: [
      "जैविक अवशेष विघटक",
      "फसल अवशेषों के विघटन और पोषक तत्वों के पुनर्चक्रण के लिए जैविक उत्पाद।",
      "EcoFAST कृषि फसल अवशेषों और जैविक पदार्थों के विघटन में सहायक है।",
      "अवशेषों का विघटन मिट्टी में जैविक कार्बन और पोषक तत्वों के पुनर्चक्रण में योगदान देता है।",
      [
        "फसल अवशेषों के विघटन में सहायक",
        "जैविक पदार्थों का पुनर्चक्रण",
        "मिट्टी में कार्बन प्रबंधन",
        "पोषक तत्वों का पुनर्चक्रण",
        "कृषि अवशेष प्रबंधन में सहायक"
      ],
      "जैविक अवशेषों का विघटन"
    ],
    gu: [
      "જૈવિક અવશેષ વિઘટક",
      "પાકના અવશેષોના વિઘટન અને પોષક તત્ત્વોના પુનઃચક્રણ માટે જૈવિક ઉત્પાદન.",
      "EcoFAST પાકના અવશેષો અને જૈવિક પદાર્થોના વિઘટનમાં મદદ કરે છે.",
      "અવશેષોનું વિઘટન જમીનમાં જૈવિક કાર્બન અને પોષક તત્ત્વોના પુનઃચક્રણમાં ફાળો આપે છે.",
      [
        "પાકના અવશેષોના વિઘટનમાં સહાયક",
        "જૈવિક પદાર્થોનું પુનઃચક્રણ",
        "જમીનમાં કાર્બન વ્યવસ્થાપન",
        "પોષક તત્ત્વોનું પુનઃચક્રણ",
        "કૃષિ અવશેષ વ્યવસ્થાપનમાં સહાયક"
      ],
      "જૈવિક અવશેષોનું વિઘટન"
    ],
    mr: [
      "सेंद्रिय अवशेष विघटक",
      "पीक अवशेषांचे विघटन आणि अन्नद्रव्यांच्या पुनर्चक्रणासाठी जैविक उत्पादन.",
      "EcoFAST शेतीतील पीक अवशेष आणि सेंद्रिय पदार्थांच्या विघटनास मदत करते.",
      "अवशेषांचे विघटन जमिनीतील सेंद्रिय कार्बन आणि अन्नद्रव्यांच्या पुनर्चक्रणास सहाय्य करते.",
      [
        "पीक अवशेषांच्या विघटनास सहाय्य",
        "सेंद्रिय पदार्थांचे पुनर्चक्रण",
        "जमिनीतील कार्बन व्यवस्थापन",
        "अन्नद्रव्यांचे पुनर्चक्रण",
        "कृषी अवशेष व्यवस्थापनास सहाय्य"
      ],
      "सेंद्रिय अवशेषांचे जैविक विघटन"
    ]
  },

  "ecoshield": {
    name: "EcoSHIELD",
    en: [
      "Protective microbial formulation",
      "A biological formulation intended to support crop protection against soil-borne fungal diseases.",
      "EcoSHIELD is described in the company brochure as a protective microbial product for managing soil-borne fungal disease pressure.",
      "It is intended for use within an approved integrated crop protection programme.",
      [
        "Supports biological crop protection",
        "Supports management of soil-borne fungal disease pressure",
        "Supports root-zone protection",
        "Suitable for integrated crop protection programmes subject to label approval"
      ],
      "Biological protection against soil-borne fungal diseases"
    ],
    hi: [
      "रक्षक सूक्ष्मजीव उत्पाद",
      "मिट्टी जनित फफूंद रोगों से फसल की जैविक सुरक्षा के लिए उत्पाद।",
      "EcoSHIELD मिट्टी जनित फफूंद रोगों के प्रबंधन के लिए रक्षक सूक्ष्मजीव उत्पाद है।",
      "इसका उपयोग स्वीकृत समेकित फसल सुरक्षा कार्यक्रम के अंतर्गत किया जाना चाहिए।",
      [
        "जैविक फसल सुरक्षा में सहायक",
        "मिट्टी जनित फफूंद रोग प्रबंधन में सहायक",
        "जड़ क्षेत्र की सुरक्षा में सहायक",
        "स्वीकृत समेकित फसल सुरक्षा कार्यक्रम में उपयोग"
      ],
      "मिट्टी जनित फफूंद रोगों से जैविक सुरक्षा"
    ],
    gu: [
      "રક્ષક સૂક્ષ્મજીવ ઉત્પાદન",
      "જમીનજન્ય ફૂગના રોગોથી પાકના જૈવિક રક્ષણ માટે ઉત્પાદન.",
      "EcoSHIELD જમીનજન્ય ફૂગના રોગોના વ્યવસ્થાપન માટે રક્ષક સૂક્ષ્મજીવ ઉત્પાદન છે.",
      "તેનો ઉપયોગ મંજૂર સંકલિત પાક સુરક્ષા કાર્યક્રમ હેઠળ કરવો જોઈએ.",
      [
        "જૈવિક પાક સુરક્ષામાં સહાયક",
        "જમીનજન્ય ફૂગના રોગોના વ્યવસ્થાપનમાં સહાયક",
        "મૂળ વિસ્તારના રક્ષણમાં સહાયક",
        "મંજૂર સંકલિત પાક સુરક્ષા કાર્યક્રમમાં ઉપયોગ"
      ],
      "જમીનજન્ય ફૂગના રોગોથી જૈવિક રક્ષણ"
    ],
    mr: [
      "संरक्षक सूक्ष्मजीव उत्पादन",
      "जमिनीतून उद्भवणाऱ्या बुरशीजन्य रोगांपासून पिकांच्या जैविक संरक्षणासाठी उत्पादन.",
      "EcoSHIELD हे जमिनीतील बुरशीजन्य रोगांच्या व्यवस्थापनासाठी संरक्षक सूक्ष्मजीव उत्पादन आहे.",
      "याचा वापर मान्यताप्राप्त एकात्मिक पीक संरक्षण कार्यक्रमात करावा.",
      [
        "जैविक पीक संरक्षणास सहाय्य",
        "जमिनीतील बुरशीजन्य रोग व्यवस्थापनास सहाय्य",
        "मुळांच्या परिसराच्या संरक्षणास सहाय्य",
        "मान्यताप्राप्त एकात्मिक पीक संरक्षणात वापर"
      ],
      "जमिनीतील बुरशीजन्य रोगांपासून जैविक संरक्षण"
    ]
  },

  "econema": {
    name: "EcoNEMA",
    en: [
      "Beneficial microbial formulation",
      "A biological formulation intended to support root protection against harmful plant-parasitic nematodes.",
      "EcoNEMA is described in the company brochure as a beneficial microbial product intended to protect crop roots from harmful nematodes.",
      "It is intended for use as part of an approved integrated nematode management programme.",
      [
        "Supports biological nematode management",
        "Supports crop root protection",
        "Supports root-zone health",
        "Assists integrated nematode management"
      ],
      "Biological root protection against harmful nematodes"
    ],
    hi: [
      "लाभकारी सूक्ष्मजीव उत्पाद",
      "हानिकारक नेमाटोड से पौधों की जड़ों की जैविक सुरक्षा के लिए उत्पाद।",
      "EcoNEMA लाभकारी सूक्ष्मजीव उत्पाद है, जो हानिकारक नेमाटोड से फसल की जड़ों की सुरक्षा में सहायक है।",
      "इसका उपयोग स्वीकृत समेकित नेमाटोड प्रबंधन कार्यक्रम में किया जाना चाहिए।",
      [
        "जैविक नेमाटोड प्रबंधन में सहायक",
        "फसल की जड़ों की सुरक्षा",
        "जड़ क्षेत्र के स्वास्थ्य में सहायक",
        "समेकित नेमाटोड प्रबंधन में सहायक"
      ],
      "हानिकारक नेमाटोड से जड़ों की जैविक सुरक्षा"
    ],
    gu: [
      "લાભદાયી સૂક્ષ્મજીવ ઉત્પાદન",
      "હાનિકારક નેમાટોડથી છોડના મૂળના જૈવિક રક્ષણ માટે ઉત્પાદન.",
      "EcoNEMA લાભદાયી સૂક્ષ્મજીવ ઉત્પાદન છે, જે હાનિકારક નેમાટોડથી પાકના મૂળના રક્ષણમાં સહાયક છે.",
      "તેનો ઉપયોગ મંજૂર સંકલિત નેમાટોડ વ્યવસ્થાપન કાર્યક્રમમાં કરવો જોઈએ.",
      [
        "જૈવિક નેમાટોડ વ્યવસ્થાપનમાં સહાયક",
        "પાકના મૂળનું રક્ષણ",
        "મૂળ વિસ્તારના સ્વાસ્થ્યમાં સહાયક",
        "સંકલિત નેમાટોડ વ્યવસ્થાપનમાં સહાયક"
      ],
      "હાનિકારક નેમાટોડથી મૂળનું જૈવિક રક્ષણ"
    ],
    mr: [
      "उपयुक्त सूक्ष्मजीव उत्पादन",
      "हानिकारक सूत्रकृमींपासून पिकांच्या मुळांच्या जैविक संरक्षणासाठी उत्पादन.",
      "EcoNEMA हे उपयुक्त सूक्ष्मजीव उत्पादन असून हानिकारक सूत्रकृमींपासून पिकांच्या मुळांचे संरक्षण करण्यास सहाय्य करते.",
      "याचा वापर मान्यताप्राप्त एकात्मिक सूत्रकृमी व्यवस्थापन कार्यक्रमात करावा.",
      [
        "जैविक सूत्रकृमी व्यवस्थापनास सहाय्य",
        "पिकांच्या मुळांचे संरक्षण",
        "मुळांच्या परिसराच्या आरोग्यास सहाय्य",
        "एकात्मिक सूत्रकृमी व्यवस्थापनास सहाय्य"
      ],
      "हानिकारक सूत्रकृमींपासून मुळांचे जैविक संरक्षण"
    ]
  }
};

const labels = {
  en: [
    "Technical Information",
    "Parameter",
    "Details",
    "Product type",
    "Primary function",
    "Microorganism",
    "Agricultural Applications",
    "Application Guidelines",
    "Follow the approved product label and consult the VRK Ecolife technical team.",
    "Use only for approved crops and applications.",
    "Brochure dosage: 1 litre per acre. Follow the approved label."
  ],
  hi: [
    "तकनीकी जानकारी",
    "मापदंड",
    "विवरण",
    "उत्पाद प्रकार",
    "मुख्य कार्य",
    "सूक्ष्मजीव",
    "कृषि उपयोग",
    "प्रयोग संबंधी दिशानिर्देश",
    "स्वीकृत उत्पाद लेबल का पालन करें और तकनीकी टीम से संपर्क करें।",
    "केवल स्वीकृत फसलों और उपयोगों के लिए प्रयोग करें।",
    "ब्रोशर के अनुसार मात्रा: 1 लीटर प्रति एकड़। स्वीकृत लेबल का पालन करें।"
  ],
  gu: [
    "તકનીકી માહિતી",
    "પરિમાણ",
    "વિગતો",
    "ઉત્પાદન પ્રકાર",
    "મુખ્ય કાર્ય",
    "સૂક્ષ્મજીવ",
    "કૃષિ ઉપયોગ",
    "વપરાશ માટે માર્ગદર્શન",
    "મંજૂર ઉત્પાદન લેબલનું પાલન કરો અને તકનીકી ટીમનો સંપર્ક કરો.",
    "માત્ર મંજૂર પાક અને ઉપયોગ માટે વાપરો.",
    "બ્રોશર મુજબ માત્રા: 1 લિટર પ્રતિ એકર. મંજૂર લેબલનું પાલન કરો."
  ],
  mr: [
    "तांत्रिक माहिती",
    "घटक",
    "तपशील",
    "उत्पादन प्रकार",
    "मुख्य कार्य",
    "सूक्ष्मजीव",
    "कृषी उपयोग",
    "वापरासाठी मार्गदर्शन",
    "मान्यताप्राप्त उत्पादन लेबलचे पालन करा आणि तांत्रिक टीमशी संपर्क साधा.",
    "फक्त मान्यताप्राप्त पिके आणि उपयोगांसाठी वापरा.",
    "माहितीपत्रकानुसार मात्रा: 1 लिटर प्रति एकर. मान्यताप्राप्त लेबलचे पालन करा."
  ]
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

const details = Object.fromEntries(
  languages.map(lang => [
    lang,
    read(`src/data/product-details/${lang}.json`)
  ])
);

// Validate all target products before changing files.
for (const slug of Object.keys(products)) {
  if (!catalogue.find(p => p.slug === slug)) {
    throw new Error(`Catalogue entry missing: ${slug}`);
  }

  if (!content.products[slug]) {
    throw new Error(`Static content missing: ${slug}`);
  }
}

// Create additional backups.
const backup = `src/data/update-backup-${Date.now()}`;
fs.mkdirSync(backup, { recursive: true });

fs.copyFileSync(
  cataloguePath,
  `${backup}/products.json`
);

fs.copyFileSync(
  contentPath,
  `${backup}/product-content.json`
);

for (const lang of languages) {
  fs.copyFileSync(
    `src/data/product-details/${lang}.json`,
    `${backup}/${lang}.json`
  );
}

for (const [slug, p] of Object.entries(products)) {
  const item = catalogue.find(x => x.slug === slug);
  const staticItem = content.products[slug];

  for (const lang of languages) {
    const [
      type,
      intro,
      overview1,
      overview2,
      benefits,
      purpose
    ] = p[lang];

    const l = labels[lang];
    const dosage = p.dose ? l[10] : l[8];

    const table = [
      [l[1], l[2]],
      [l[3], type],
      [l[4], purpose]
    ];

    if (p.organism) {
      table.push([l[5], p.organism]);
    }

    details[lang][slug] = {
      type,
      intro,
      overview: [overview1, overview2],
      benefits: benefits.map(t => ({ t })),
      sections: [
        {
          h: l[0],
          web: true,
          table
        },
        {
          h: l[6],
          web: true,
          list: [purpose, l[9]]
        },
        {
          h: l[7],
          web: true,
          list: [dosage]
        }
      ],
      dosageNote: dosage,
      dosageNotePdf: dosage
    };

    staticItem.type[lang] = type;
    staticItem.description[lang] = intro;
    staticItem.benefits[lang] = benefits;
    staticItem.draft = true;

    console.log(`UPDATED: ${p.name} - ${lang}`);
  }

  item.short_description = p.en[1];
  item.description = [p.en[2], p.en[3]].join("\n\n");
  item.benefits = p.en[4];
  item.dosage = p.dose ? labels.en[10] : labels.en[8];

  if (p.packs) {
    item.pack_sizes = p.packs;
  }

  if (p.organism) {
    item.composition = p.organism;
  }
}

write(cataloguePath, catalogue);
write(contentPath, content);

for (const lang of languages) {
  write(
    `src/data/product-details/${lang}.json`,
    details[lang]
  );
}

console.log("\nSUCCESS: Four products updated.");
console.log("16 multilingual entries completed.");
console.log("Backup saved:", backup);
console.log("PDF downloads remain in draft mode.");
