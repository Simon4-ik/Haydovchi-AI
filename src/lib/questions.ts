import { Bilet, Question, QuestionBank } from '../types';

let cache: Promise<QuestionBank> | null = null;

export function loadBank(): Promise<QuestionBank> {
  if (!cache) {
    cache = fetch('/data/questions.json', { cache: 'force-cache' }).then(async (res) => {
      if (!res.ok) {
        cache = null;
        throw new Error(`Failed to load question bank: ${res.status}`);
      }
      return (await res.json()) as QuestionBank;
    });
  }
  return cache;
}

function shuffle<T>(items: readonly T[]): T[] {
  const arr = items.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export async function getBilets(): Promise<Bilet[]> {
  const bank = await loadBank();
  return bank.bilets;
}

export async function getQuestionsForBilet(biletNumber: number): Promise<Question[]> {
  const bank = await loadBank();
  return bank.questions.filter((q) => q.biletNumber === biletNumber);
}

export async function getRandomQuestions(count: number): Promise<Question[]> {
  const bank = await loadBank();
  return shuffle(bank.questions).slice(0, count);
}

export async function getTotalQuestionCount(): Promise<number> {
  const bank = await loadBank();
  return bank.questions.length;
}
