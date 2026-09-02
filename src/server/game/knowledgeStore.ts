export interface KnowledgeQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number; // Keep strictly on server!
  explanation: string;
  pointsBonus: number;
}

export interface KnowledgeQuestionClientPayload {
  questionId: string;
  question: string;
  options: [string, string, string, string];
  pointsBonus: number;
}

export interface KnowledgeAnswerResult {
  isCorrect: boolean;
  correctIndex: number;
  explanation: string;
  pointsAwarded: number;
  newScore: number;
}

// 10 Official Thai Diabetes Knowledge Questions (Source Material Image 4)
export const KNOWLEDGE_QUESTIONS: KnowledgeQuestion[] = [
  {
    id: 'kq_01',
    question: '1. โรคเบาหวานเกิดจากอะไร?',
    options: [
      'เกิดจากร่างกายผลิตอินซูลินไม่เพียงพอหรือใช้อินซูลินผิดปกติ',
      'เกิดจากการทานน้ำตาลมากเกินไปในวันเดียว',
      'เกิดจากการออกกำลังกายมากเกินไป',
      'เกิดจากภาวะขาดสารอาหารรุนแรง',
    ],
    correctIndex: 0,
    explanation: 'เฉลย: เกิดจากร่างกายผลิตอินซูลินไม่เพียงพอหรือใช้ย่ออินซูลินผิดปกติ ทำให้ระดับน้ำตาลในเลือดสูงกว่าปกติ',
    pointsBonus: 5,
  },
  {
    id: 'kq_02',
    question: '2. น้ำตาลในเลือดควรควบคุมให้อยู่ที่ระดับใด?',
    options: [
      'ควรรู้อยู่ระหว่าง 80-120 mg/dL สำหรับผู้ที่ดูแลสุขภาพ',
      'ควรรู้อยู่ระหว่าง 150-200 mg/dL',
      'ควรรู้อยู่ระหว่าง 200-300 mg/dL',
      'ควรรู้อยู่ต่ำกว่า 50 mg/dL',
    ],
    correctIndex: 0,
    explanation: 'เฉลย: ควรรู้อยู่ระหว่าง 80-120 mg/dL สำหรับผู้ที่ดูแลสุขภาพและรักษาระดับน้ำตาล',
    pointsBonus: 5,
  },
  {
    id: 'kq_03',
    question: '3. ผลไม้ชนิดใดมีน้ำตาลสูงและควรระวัง?',
    options: [
      'ผลไม้หวาน เช่น ทุเรียน ลำไย มะม่วงสุก',
      'แอปเปิ้ลเขียว และฝรั่ง',
      'ส้มโอ และมะนาว',
      'แตงกวา และมะเขือเทศ',
    ],
    correctIndex: 0,
    explanation: 'เฉลย: ผลไม้หวาน เช่น ทุเรียน ลำไย มะม่วงสุก มีปริมาณน้ำตาลสูง ควรบริโภคด้วยความระมัดระวัง',
    pointsBonus: 5,
  },
  {
    id: 'kq_04',
    question: '4. ทำไมผู้ป่วยเบาหวานต้องออกกำลังกายสม่ำเสมอ?',
    options: [
      'ช่วยควบคุมน้ำหนักและปรับระดับน้ำตาลในเลือด',
      'เพื่อทำให้ร่างกายรู้สึกเหนื่อยมาก',
      'เพื่อลดการทำงานของหัวใจ',
      'เพื่อเพิ่มน้ำหนักตัวอย่างรวดเร็ว',
    ],
    correctIndex: 0,
    explanation: 'เฉลย: การออกกำลังกายสม่ำเสมอช่วยควบคุมน้ำหนัก และเพิ่มการตอบสนองต่ออินซูลินเพื่อปรับระดับน้ำตาลในเลือด',
    pointsBonus: 5,
  },
  {
    id: 'kq_05',
    question: '5. ภาวะแทรกซ้อนที่พบบ่อยจากโรคเบาหวานมีอะไรบ้าง?',
    options: [
      'แผลเรื้อรัง ตาพร่า ไตวาย โรคหัวใจ',
      'ปวดศีรษะเล็กน้อยชั่วคราว',
      'ผมร่วงกะทันหัน',
      'อาการฟันบวมน้ำ',
    ],
    correctIndex: 0,
    explanation: 'เฉลย: ภาวะแทรกซ้อนจากเบาหวาน ได้แก่ แผลเรื้อรัง ตาพร่า (เบาหวานขึ้นตา) ไตวาย และโรคหัวใจและหลอดเลือด',
    pointsBonus: 5,
  },
  {
    id: 'kq_06',
    question: '6. ควรทานอาหารประเภทใดเพื่อช่วยควบคุมระดับน้ำตาล?',
    options: [
      'อาหารที่มีใยอาหารสูง เช่น ผัก ผลไม้ที่น้ำตาลต่ำ ข้าวกล้อง',
      'ขนมหวาน ชานมไข่มุก และน้ำอัดลม',
      'อาหารทอดและของมัน',
      'อาหารรสเค็มจัดและอาหารแปรรูป',
    ],
    correctIndex: 0,
    explanation: 'เฉลย: อาหารที่มีใยอาหารสูง เช่น ผัก ผลไม้ที่น้ำตาลต่ำ และข้าวกล้อง ช่วยชะลอการดูดซึมน้ำตาลเข้าสู่กระแสเลือด',
    pointsBonus: 5,
  },
  {
    id: 'kq_07',
    question: '7. การตรวจน้ำตาลปลายนิ้วมีความสำคัญอย่างไร?',
    options: [
      'ช่วยให้รู้ระดับน้ำตาลและปรับการดูแลได้ทันเวลา',
      'ช่วยรักษาโรคเบาหวานให้หายขาดได้ทันที',
      'สามารถใช้แทนการทานยาตามแพทย์สั่งได้',
      'ทำให้ไม่ต้องควบคุมอาหารอีกต่อไป',
    ],
    correctIndex: 0,
    explanation: 'เฉลย: การตรวจน้ำตาลปลายนิ้วช่วยให้ทราบระดับน้ำตาลแบบเรียลไทม์ และปรับอาหาร ทายา หรือพบแพทย์ได้ทันเวลา',
    pointsBonus: 5,
  },
  {
    id: 'kq_08',
    question: '8. ถ้าพบระดับน้ำตาลสูงเกินไป ควรทำอย่างไร?',
    options: [
      'ดื่มน้ำมากขึ้น ออกกำลังกาย และปรึกษาแพทย์',
      'ทานขนมหวานเพิ่มทันที',
      'งดดื่มน้ำทุกชนิด',
      'นอนหลับพักผ่อนโดยไม่สนใจอาการ',
    ],
    correctIndex: 0,
    explanation: 'เฉลย: ดื่มน้ำเปล่ามากขึ้นเพื่อช่วยขับน้ำตาลส่วนเกินทางปัสสาวะ ออกกำลังกายเบาๆ และปรึกษาแพทย์',
    pointsBonus: 5,
  },
  {
    id: 'kq_09',
    question: '9. ยาเบาหวานควรทานตามคำแนะนำของใคร?',
    options: [
      'ปรึกษาแพทย์หรือเภสัชกร',
      'ซื้อทานเองตามโฆษณาในอินเทอร์เน็ต',
      'ทานตามที่เพื่อนแนะนำ',
      'หยุดทานยาเองเมื่อรู้สึกอาการดีขึ้น',
    ],
    correctIndex: 0,
    explanation: 'เฉลย: ควรทานยาตามคำแนะนำของแพทย์หรือเภสัชกรอย่างเคร่งครัด ห้ามปรับหรือหยุดยาเอง',
    pointsBonus: 5,
  },
  {
    id: 'kq_10',
    question: '10. การนอนพักผ่อนไม่เพียงพอส่งผลต่อเบาหวานอย่างไร?',
    options: [
      'ทำให้ระดับน้ำตาลไม่คงที่และร่างกายเครียด',
      'ช่วยลดระดับน้ำตาลได้อย่างรวดเร็ว',
      'ทำให้การฉีดอินซูลินได้ผลดีขึ้น',
      'ไม่มีผลกระทบใดๆ ต่อระดับน้ำตาล',
    ],
    correctIndex: 0,
    explanation: 'เฉลย: การนอนไม่เพียงพอหลั่งฮอร์โมนความเครียด (Cortisol) ซึ่งกระตุ้นให้ระดับน้ำตาลในเลือดสูงขึ้นและไม่คงที่',
    pointsBonus: 5,
  },
];

// Card-to-Question Mapping ensuring 1-to-1 correspondence with unique deck cards
const CARD_TO_QUESTION_MAP: Record<string, string> = {
  'knowledge-001': 'kq_01',
  'knowledge-002': 'kq_02',
  'knowledge-003': 'kq_03',
  'knowledge-004': 'kq_04',
  'knowledge-005': 'kq_05',
  'knowledge-006': 'kq_06',
  'knowledge-007': 'kq_07',
  'knowledge-008': 'kq_08',
  'knowledge-009': 'kq_09',
  'knowledge-010': 'kq_10',
};

// Returns client payload with shuffled options for a specific card, guaranteeing NO duplicate questions
export function getKnowledgeQuestionPayloadByCard(
  cardId?: string,
  usedQuestionIds: string[] = []
): KnowledgeQuestionClientPayload {
  const targetQId = cardId ? CARD_TO_QUESTION_MAP[cardId] : undefined;
  let q = targetQId ? KNOWLEDGE_QUESTIONS.find((item) => item.id === targetQId) : undefined;

  // If already used or not mapped, choose an unused question from remaining pool
  if (!q || usedQuestionIds.includes(q.id)) {
    const available = KNOWLEDGE_QUESTIONS.filter((item) => !usedQuestionIds.includes(item.id));
    if (available.length > 0) {
      q = available[Math.floor(Math.random() * available.length)];
    } else {
      q = KNOWLEDGE_QUESTIONS[Math.floor(Math.random() * KNOWLEDGE_QUESTIONS.length)];
    }
  }

  // Fisher-Yates shuffle options
  const shuffledOptions = [...q.options] as [string, string, string, string];
  for (let i = shuffledOptions.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffledOptions[i], shuffledOptions[j]] = [shuffledOptions[j], shuffledOptions[i]];
  }

  return {
    questionId: q.id,
    question: q.question,
    options: shuffledOptions,
    pointsBonus: q.pointsBonus,
  };
}

// Returns client payload with shuffled options (legacy random)
export function getRandomKnowledgeQuestionPayload(usedQuestionIds: string[] = []): KnowledgeQuestionClientPayload {
  return getKnowledgeQuestionPayloadByCard(undefined, usedQuestionIds);
}

// Server authority validation
export function evaluateKnowledgeAnswer(
  questionId: string,
  selectedIndex: number,
  currentOptions?: [string, string, string, string]
): { isCorrect: boolean; correctIndex: number; explanation: string; pointsBonus: number } {
  const q = KNOWLEDGE_QUESTIONS.find((item) => item.id === questionId);

  if (!q) {
    return {
      isCorrect: false,
      correctIndex: 0,
      explanation: 'ไม่พบข้อมูลคำถามนี้ในระบบ',
      pointsBonus: 0,
    };
  }

  // The correct answer text in KNOWLEDGE_QUESTIONS
  const correctAnswerText = q.options[q.correctIndex];

  // If currentOptions (shuffled options) is provided, find the index of correctAnswerText in currentOptions
  let correctIndexInActiveQuiz = q.correctIndex;
  let isCorrect = false;

  if (currentOptions && Array.isArray(currentOptions)) {
    const foundIdx = currentOptions.indexOf(correctAnswerText);
    if (foundIdx !== -1) {
      correctIndexInActiveQuiz = foundIdx;
    }
    isCorrect = selectedIndex === correctIndexInActiveQuiz;
  } else {
    isCorrect = selectedIndex === q.correctIndex;
  }

  return {
    isCorrect,
    correctIndex: correctIndexInActiveQuiz,
    explanation: q.explanation,
    pointsBonus: isCorrect ? q.pointsBonus : 0,
  };
}

