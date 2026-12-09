import type { LanguageCode } from '../types/models';

export function buildFaqFallbackReply(query: string, lang: LanguageCode): string {
  const q = query.toLowerCase();

  if (q.includes('ph') || q.includes('acid') || q.includes('alkal') || q.includes('पीएच') || q.includes('कार्बन') || q.includes('carbon')) {
    return lang === 'hi'
      ? 'मिट्टी का pH (6.5–7.5 आदर्श) बताता है कि मिट्टी अम्लीय है या क्षारीय। जैविक कार्बन (0.5% से अधिक बेहतर) मिट्टी की उर्वरता और सूक्ष्मजीव स्वास्थ्य दर्शाता है। (डेमो FAQ उत्तर — सटीक परिणाम के लिए प्रयोगशाला परीक्षण कराएं।)'
      : 'Soil pH measures acidity or alkalinity (6.5–7.5 is ideal for most Indian crops). Organic Carbon (>0.50% is healthy) indicates organic matter and microbial fertility. (Demo FAQ fallback — book a lab test for verified field values.)';
  }

  if (q.includes('npk') || q.includes('nitrogen') || q.includes('phosphorus') || q.includes('potassium') || q.includes('नाइट्रोजन') || q.includes('पोटाश')) {
    return lang === 'hi'
      ? 'NPK मुख्य पोषक तत्व हैं: नाइट्रोजन (N) पत्तियों की वृद्धि में, फॉस्फोरस (P) जड़ों और फूलों के विकास में, और पोटाश (K) रोग प्रतिरोधक क्षमता व दाने की गुणवत्ता में मदद करता है। बिना मिट्टी जांच रिपोर्ट के उर्वरक मात्रा तय न करें। (डेमो FAQ उत्तर)'
      : 'NPK are primary macronutrients: Nitrogen (N) supports leafy growth, Phosphorus (P) strengthens roots and flowering, and Potassium (K) improves crop resilience and grain quality. Always base fertilizer quantities on a completed soil report. (Demo FAQ fallback)';
  }

  if (q.includes('sample') || q.includes('collect') || q.includes('नमूना') || q.includes('कैसे')) {
    return lang === 'hi'
      ? 'मिट्टी का नमूना लेने के लिए खेत में ज़िग-ज़ैग तरीके से 8–10 स्थानों से 15 सेमी (6 इंच) गहराई का V-आकार का गड्ढा खोदें, पत्तियां हटाएं, सभी नमूनों को साफ कपड़े पर मिलाकर छाया में सुखाएं और लगभग 500 ग्राम साफ थैली में जमा करें। (डेमो FAQ उत्तर)'
      : 'To collect a sample: pick 8–10 points across your field in a zig-zag pattern, dig a 15 cm (6 inch) V-shaped cut, mix the sub-samples on a clean sheet, dry in shade, and pack ~500g in a clean bag with your Appointment ID. (Demo FAQ fallback)';
  }

  if (q.includes('track') || q.includes('book') || q.includes('pdf') || q.includes('report') || q.includes('ट्रैक') || q.includes('रिपोर्ट')) {
    return lang === 'hi'
      ? 'अपॉइंटमेंट बुक करने के लिए "अपॉइंटमेंट बुक करें" पेज पर जाएं, स्थिति देखने के लिए "स्थिति ट्रैक करें" में अपनी BM-ID डालें, और रिपोर्ट तैयार होने पर "मृदा रिपोर्ट" से PDF डाउनलोड करें। (डेमो FAQ उत्तर)'
      : 'Use "Book Appointment" to submit your sample request (starts as Pending), "Track Status" with your BM-2026-XXXX ID to view all 6 stages, and "Soil Reports" to view or download your PDF report once Report Ready. (Demo FAQ fallback)';
  }

  return lang === 'hi'
    ? 'नमस्ते! यह भू-मित्र का ऑफलाइन FAQ मोड है। आप मिट्टी का नमूना लेने, pH, NPK, जैविक कार्बन, अपॉइंटमेंट बुकिंग या रिपोर्ट डाउनलोड के बारे में पूछ सकते हैं। (डेमो FAQ उत्तर — एआई सेवा उपलब्ध न होने पर सक्रिय)'
    : 'Hello! This is BHOO-MITRA Demo FAQ mode. You can ask about soil sample collection, soil pH, Organic Carbon, NPK nutrients, booking appointments, tracking status, or downloading PDF reports. (Demo FAQ fallback mode)';
}
