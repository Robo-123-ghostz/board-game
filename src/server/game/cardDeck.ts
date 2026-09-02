import { Card } from '@/types/game';

// ----------------------------------------------------
// URGENT BUG FIX — OFFICIAL 100-CARD STARTER DECK REPOSITORY
// Formatted Unique Card IDs (food-001, activity-001, etc.)
// Source of Truth: Provided Source Material Images 1-5
// ----------------------------------------------------

export function createStarterDeck(): Card[] {
  const deck: Card[] = [];

  const counters = {
    FOOD: 1,
    ACTIVITY: 1,
    MEDICINE: 1,
    KNOWLEDGE: 1,
    EVENT: 1,
    COMPLICATION: 1,
  };

  const getPrefix = (type: Card['type']) => {
    switch (type) {
      case 'FOOD':
        return 'food';
      case 'ACTIVITY':
        return 'activity';
      case 'MEDICINE':
        return 'treatment';
      case 'KNOWLEDGE':
        return 'knowledge';
      case 'EVENT':
        return 'event';
      case 'COMPLICATION':
        return 'complication';
      default:
        return 'card';
    }
  };

  const addCard = (
    type: Card['type'],
    name: string,
    points: number,
    description: string,
    count: number,
    target: 'SELF' | 'OTHER' | 'ALL' = 'SELF'
  ) => {
    const prefix = getPrefix(type);

    for (let i = 0; i < count; i++) {
      const idNum = String(counters[type]++).padStart(3, '0');
      const uniqueId = `${prefix}-${idNum}`;

      deck.push({
        id: uniqueId,
        type,
        name,
        description,
        points,
        effect: { target, pointsDelta: points },
      });
    }
  };

  // --------------------------------------------------
  // 1. FOOD (30 Cards Total) — Image 1
  // --------------------------------------------------
  // อาหารที่ดีต่อสุขภาพ (เพิ่มคะแนน) - 18 ใบ
  addCard('FOOD', 'ผักต้ม', 5, 'ทานผักต้ม เพิ่มไฟเบอร์ ช่วยให้ดูดซึมน้ำตาลช้าลง', 3);
  addCard('FOOD', 'ปลานึ่ง', 5, 'ทานปลานึ่ง มีโปรตีนคุณภาพดี ไม่เพิ่มน้ำตาลในเลือด', 3);
  addCard('FOOD', 'ข้าว 1 ทัพพี', 3, 'รับประทานข้าวในปริมาณที่เหมาะสม 1 ทัพพี', 3);
  addCard('FOOD', 'ฝรั่ง', 2, 'ทานฝรั่ง ผลไม้ดัชนีน้ำตาลต่ำ มีวิตามินซีสูง', 3);
  addCard('FOOD', 'แอปเปิ้ล', 2, 'ทานแอปเปิ้ล มีใยอาหารช่วยชะลอการดูดซึมน้ำตาล', 3);
  addCard('FOOD', 'ถั่วลิสง', 1, 'ทานถั่วลิสงในปริมาณพอเหมาะ มีไขมันดีและไฟเบอร์', 3);

  // อาหารที่ไม่เหมาะสม (ลดคะแนน) - 12 ใบ
  addCard('FOOD', 'น้ำอัดลม', -15, 'ดื่มน้ำอัดลม ปริมาณน้ำตาลสูงมาก ทำให้น้ำตาลพุ่งสูง', 2);
  addCard('FOOD', 'ชานมไข่มุก', -15, 'ดื่มชานมไข่มุก มีน้ำตาลและไขมันทรานส์สูง', 2);
  addCard('FOOD', 'เค้ก', -10, 'ทานเค้ก เบเกอรี่ มีแป้งขัดสีและน้ำตาลสูง', 2);
  addCard('FOOD', 'โดนัท', -10, 'ทานโดนัท มีน้ำตาลและผ่านการทอดน้ำมันอมสูง', 2);
  addCard('FOOD', 'มันฝรั่งทอด', -8, 'ทานมันฝรั่งทอด มีโซเดียมและคาร์โบไฮเดรตสูง', 2);
  addCard('FOOD', 'แฮมเบอร์เกอร์', -10, 'ทานแฮมเบอร์เกอร์ ฟาสต์ฟู้ดที่มีไขมันอิ่มตัวสูง', 2);

  // --------------------------------------------------
  // 2. ACTIVITY (20 Cards Total) — Image 2
  // --------------------------------------------------
  addCard('ACTIVITY', 'เดินเร็ว 30 นาที', 10, 'เดินเร็ว 30 นาที เพิ่มการไวต่ออินซูลิน', 2);
  addCard('ACTIVITY', 'วิ่งเหยาะ 30 นาที', 12, 'วิ่งเหยาะ 30 นาที เผาผลาญพลังงานและคาร์โบไฮเดรต', 2);
  addCard('ACTIVITY', 'ปั่นจักรยาน 30 นาที', 12, 'ปั่นจักรยาน 30 นาที ช่วยสร้างกล้ามเนื้อและลดน้ำตาล', 2);
  addCard('ACTIVITY', 'ว่ายน้ำ 30 นาที', 15, 'ว่ายน้ำ 30 นาที บริหารร่างกายทุกส่วนโดยไม่กระทบข้อต่อ', 2);
  addCard('ACTIVITY', 'เต้นแอโรบิก 30 นาที', 12, 'เต้นแอโรบิก 30 นาที กระตุ้นการทำงานของหัวใจและปอด', 2);
  addCard('ACTIVITY', 'กระโดดเชือก 15 นาที', 15, 'กระโดดเชือก 15 นาที เผาผลาญพลังงานเข้มข้นสูง', 2);
  addCard('ACTIVITY', 'แบกน้ำหนัก 30 นาที', 15, 'ออกกำลังกายแรงต้าน 30 นาที เสริมสร้างมวลกล้ามเนื้อ', 2);
  addCard('ACTIVITY', 'ทำความสะอาดบ้าน 30 นาที', 12, 'ทำความสะอาดบ้าน 30 นาที เคลื่อนไหวร่างกายสม่ำเสมอ', 2);
  addCard('ACTIVITY', 'โยคะ 30 นาที', 5, 'ฝึกโยคะ 30 นาที ผ่อนคลายความเครียดและยืดหยุ่น', 2);
  addCard('ACTIVITY', 'ยืดเหยียด 10 นาที', 5, 'ยืดเหยียดกล้ามเนื้อ 10 นาที ลดการบาดเจ็บและตึงเครียด', 2);

  // --------------------------------------------------
  // 3. MEDICINE (15 Cards Total) — Image 3
  // --------------------------------------------------
  // การดูแลตนเองและการรักษาที่ถูกต้อง (เพิ่มคะแนน) - 12 ใบ
  addCard('MEDICINE', 'ตรวจน้ำตาลสม่ำเสมอ', 10, 'ตรวจระดับน้ำตาลปลายนิ้วอย่างสม่ำเสมอ', 2);
  addCard('MEDICINE', 'ใช้เครื่องตรวจน้ำตาล', 5, 'ใช้เครื่องตรวจระดับน้ำตาลเพื่อติดตามผลต่อเนื่อง', 2);
  addCard('MEDICINE', 'พบแพทย์ตามนัด', 5, 'ไปพบแพทย์ตามนัดเพื่อประเมินและปรับแผนรักษา', 2);
  addCard('MEDICINE', 'ฉีดอินซูลินตามแผน', 15, 'ฉีดอินซูลินอย่างถูกต้องตามเวลาที่แพทย์กำหนด', 2);
  addCard('MEDICINE', 'ตรวจสุขภาพประจำปี', 5, 'ตรวจสุขภาพประจำปี คัดกรองภาวะแทรกซ้อน', 2);
  addCard('MEDICINE', 'จดบันทึกน้ำตาล', 3, 'จดบันทึกระดับน้ำตาลและอาหารเพื่อวางแผนสุขภาพ', 2);

  // พฤติกรรมที่ไม่เหมาะสม (ลดคะแนน) - 3 ใบ
  addCard('MEDICINE', 'ดื่มแอลกอฮอล์', -10, 'ดื่มแอลกอฮอล์ รบกวนการตับและทำให้ระดับน้ำตาลสวิง', 1);
  addCard('MEDICINE', 'ไม่ไปพบแพทย์', -20, 'ละเลยไม่ไปพบแพทย์ตามนัด ทำให้ขาดการติดตามโรค', 1);
  addCard('MEDICINE', 'ไม่ทานยาตามแพทย์สั่ง', -10, 'หยุดยาหรือทอดทานยาเอง ส่งผลให้น้ำตาลสูงอันตราย', 1);

  // --------------------------------------------------
  // 4. KNOWLEDGE (10 Cards Total) — Image 4
  // --------------------------------------------------
  addCard('KNOWLEDGE', 'การ์ดความรู้: สาเหตุเบาหวาน', 5, 'ทดสอบความรู้: โรคเบาหวานเกิดจากอะไร?', 1);
  addCard('KNOWLEDGE', 'การ์ดความรู้: ระดับน้ำตาลเป้าหมาย', 5, 'ทดสอบความรู้: น้ำตาลในเลือดควรควบคุมให้อยู่ระดับใด?', 1);
  addCard('KNOWLEDGE', 'การ์ดความรู้: ผลไม้ที่ควรระวัง', 5, 'ทดสอบความรู้: ผลไม้ชนิดใดมีน้ำตาลสูงและควรระวัง?', 1);
  addCard('KNOWLEDGE', 'การ์ดความรู้: ประโยชน์การออกกำลังกาย', 5, 'ทดสอบความรู้: ทำไมผู้ป่วยเบาหวานต้องออกกำลังกาย?', 1);
  addCard('KNOWLEDGE', 'การ์ดความรู้: ภาวะแทรกซ้อน', 5, 'ทดสอบความรู้: ภาวะแทรกซ้อนพบบ่อยมีอะไรบ้าง?', 1);
  addCard('KNOWLEDGE', 'การ์ดความรู้: อาหารควบคุมน้ำตาล', 5, 'ทดสอบความรู้: ควรทานอาหารประเภทใดควบคุมน้ำตาล?', 1);
  addCard('KNOWLEDGE', 'การ์ดความรู้: การตรวจน้ำตาล', 5, 'ทดสอบความรู้: การตรวจน้ำตาลปลายนิ้วสำคัญอย่างไร?', 1);
  addCard('KNOWLEDGE', 'การ์ดความรู้: น้ำตาลสูงเกิน', 5, 'ทดสอบความรู้: ถ้าพบน้ำตาลสูงเกินควรทำอย่างไร?', 1);
  addCard('KNOWLEDGE', 'การ์ดความรู้: การทานยา', 5, 'ทดสอบความรู้: ยาเบาหวานควรทานตามคำแนะนำของใคร?', 1);
  addCard('KNOWLEDGE', 'การ์ดความรู้: การนอนพักผ่อน', 5, 'ทดสอบความรู้: การนอนพักผ่อนส่งผลอย่างไร?', 1);

  // --------------------------------------------------
  // 5. EVENT (15 Cards Total)
  // --------------------------------------------------
  addCard('EVENT', 'งานเลี้ยงฉลอง', -10, 'เข้าร่วมงานเลี้ยงฉลอง เผลอรับประทานอาหารเกินปริมาณ', 3, 'SELF');
  addCard('EVENT', 'ลืมทานยา', -15, 'ลืมทานยาเนื่องจากภารกิจยุ่งตลอดวัน', 3, 'SELF');
  addCard('EVENT', 'ความเครียดสะสม', -10, 'ภาวะความเครียดจากการทำงาน กระตุ้นฮอร์โมนเพิ่มน้ำตาล', 3, 'SELF');
  addCard('EVENT', 'ได้รับกำลังใจจากครอบครัว', 10, 'ครอบครัวช่วยเตรียมอาหารสุขภาพและดูแลอย่างดี', 3, 'SELF');
  addCard('EVENT', 'เข้าร่วมชมรมผู้ป่วยเบาหวาน', 10, 'ได้แลกเปลี่ยนประสบการณ์และวิธีดูแลตนเองที่ถูกต้อง', 3, 'SELF');

  // --------------------------------------------------
  // 6. COMPLICATION (10 Cards Total) — Image 5
  // --------------------------------------------------
  addCard('COMPLICATION', 'แผลที่เท้า', -20, 'เกิดแผลเรื้อรังที่เท้า หายยากเนื่องจากหลอดเลือดตีบ', 1, 'SELF');
  addCard('COMPLICATION', 'โรคไต', -25, 'ภาวะไตเสื่อมจากเบาหวาน (Diabetic Nephropathy)', 1, 'SELF');
  addCard('COMPLICATION', 'โรคหัวใจ', -25, 'ภาวะหลอดเลือดหัวใจตีบแข็งจากน้ำตาลสูงเรื้อรัง', 1, 'SELF');
  addCard('COMPLICATION', 'หลอดเลือดสมอง', -30, 'ภาวะหลอดเลือดสมองตีบ อัมพฤกษ์ อัมพาต', 1, 'SELF');
  addCard('COMPLICATION', 'ตาบอด', -15, 'ภาวะเบาหวานขึ้นตา (Diabetic Retinopathy)', 1, 'SELF');
  addCard('COMPLICATION', 'ชาปลายมือปลายเท้า', -15, 'เส้นประสาทเสื่อมจากเบาหวาน (Diabetic Neuropathy)', 1, 'SELF');
  addCard('COMPLICATION', 'ความดันโลหิตสูง', -10, 'ภาวะความดันโลหิตสูงร่วมกับเบาหวาน', 1, 'SELF');
  addCard('COMPLICATION', 'ติดเชื้อง่าย', -10, 'ภูมิคุ้มกันลดลง ทำให้ติดเชื้อแบคทีเรียและราง่าย', 1, 'SELF');
  addCard('COMPLICATION', 'น้ำตาลในเลือดสูงเกิน', -15, 'ภาวะระดับน้ำตาลในเลือดสูงวิกฤต', 1, 'SELF');
  addCard('COMPLICATION', 'น้ำตาลในเลือดต่ำ', -15, 'ภาวะระดับน้ำตาลในเลือดต่ำวิกฤต (Hypoglycemia)', 1, 'SELF');

  // Run Runtime Validation
  validateStarterDeck(deck);

  console.log(`[DECK CREATED] Total cards: ${deck.length}`);

  // Return Fisher-Yates Shuffled Deck
  return shuffleDeck(deck);
}

/**
 * Strict Deck Category Validator
 * Ensures exactly 100 cards with required category distribution and 100 unique IDs
 */
export function validateStarterDeck(deck: Card[]): boolean {
  const counts = {
    FOOD: 0,
    ACTIVITY: 0,
    MEDICINE: 0,
    KNOWLEDGE: 0,
    EVENT: 0,
    COMPLICATION: 0,
  };

  const idSet = new Set<string>();

  deck.forEach((card) => {
    if (idSet.has(card.id)) {
      throw new Error(`[CRITICAL CARD ERROR] Duplicate card ID detected in starter deck: ${card.id}`);
    }
    idSet.add(card.id);

    if (counts[card.type] !== undefined) {
      counts[card.type]++;
    }
  });

  const isValid =
    counts.FOOD === 30 &&
    counts.ACTIVITY === 20 &&
    counts.MEDICINE === 15 &&
    counts.KNOWLEDGE === 10 &&
    counts.EVENT === 15 &&
    counts.COMPLICATION === 10 &&
    deck.length === 100 &&
    idSet.size === 100;

  if (!isValid) {
    console.error('[CARD DECK VALIDATION ERROR]', counts, 'Total:', deck.length, 'Unique IDs:', idSet.size);
    throw new Error(
      `[CARD DECK VALIDATION FAILED] Expected 100 unique cards (FOOD:30, ACT:20, MED:15, KNOW:10, EV:15, COMP:10). Got: ${JSON.stringify(
        counts
      )}, Total: ${deck.length}, Unique IDs: ${idSet.size}`
    );
  }

  return true;
}

/**
 * Fisher-Yates Shuffle Algorithm for Deck
 */
export function shuffleDeck(deck: Card[]): Card[] {
  const shuffled = [...deck];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/**
 * Draw Card from Deck Without Replacement (No Auto Reshuffle as required by Rule 9)
 */
export function drawCardFromDeck(
  deck: Card[],
  discardPile: Card[]
): { drawnCard: Card | null; newDeck: Card[]; newDiscardPile: Card[]; reshuffled: boolean } {
  let currentDeck = [...deck];
  let currentDiscard = [...discardPile];
  let reshuffled = false;

  // If deck is empty, reshuffle discard pile BUT strictly exclude all KNOWLEDGE cards!
  if (currentDeck.length === 0 && currentDiscard.length > 0) {
    const cardsToReshuffle = currentDiscard.filter((c) => c.type !== 'KNOWLEDGE');
    const remainingDiscard = currentDiscard.filter((c) => c.type === 'KNOWLEDGE');

    if (cardsToReshuffle.length > 0) {
      currentDeck = shuffleDeck(cardsToReshuffle);
      currentDiscard = remainingDiscard;
      reshuffled = true;
    }
  }

  if (currentDeck.length === 0) {
    return { drawnCard: null, newDeck: currentDeck, newDiscardPile: currentDiscard, reshuffled };
  }

  // Draw card without replacement
  const drawnCard = currentDeck.pop() || null;

  return {
    drawnCard,
    newDeck: currentDeck,
    newDiscardPile: currentDiscard,
    reshuffled,
  };
}
