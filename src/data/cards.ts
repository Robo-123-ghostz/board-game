import { Card } from '@/types/game';

// Sample card definitions for future game logic
export const SAMPLE_CARDS: Card[] = [
  {
    id: 'food_01',
    name: 'สลัดผักสด',
    type: 'FOOD',
    description: 'ทานสลัดผักสด เพิ่มไฟเบอร์ ช่วยลดระดับน้ำตาลในเลือด',
    points: -15,
    bloodSugarImpact: -15,
    healthImpact: 10,
    knowledgeImpact: 5,
    targetType: 'SELF',
  },
  {
    id: 'act_01',
    name: 'เดินเร็ว 30 นาที',
    type: 'ACTIVITY',
    description: 'ออกกำลังกายด้วยการเดินเร็ว ช่วยเพิ่มการไวต่ออินซูลิน',
    points: -25,
    bloodSugarImpact: -25,
    healthImpact: 15,
    knowledgeImpact: 10,
    targetType: 'SELF',
  },
  {
    id: 'med_01',
    name: 'รับประทานยาตามแพทย์สั่ง',
    type: 'MEDICINE',
    description: 'ทานยาลดน้ำตาลในเลือดอย่างเคร่งครัด',
    points: -35,
    bloodSugarImpact: -35,
    healthImpact: 5,
    targetType: 'SELF',
  },
];
