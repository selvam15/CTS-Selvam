export enum SymbolType {
  SQUARE = 'SQUARE',
  CIRCLE = 'CIRCLE',
  TRIANGLE = 'TRIANGLE',
  PLUS = 'PLUS',
  STAR = 'STAR',
}

export type CellContent = SymbolType | null | 'EMPTY';

export type Grid = CellContent[][];

export interface Puzzle {
  grid: Grid;
  options: SymbolType[];
  correctAnswer: SymbolType;
}

export type GameState = 'HOME' | 'INSTRUCTIONS' | 'PLAYING' | 'FINISHED';

export type Difficulty = 3 | 4 | 5;

export interface Feedback {
  message: string;
  type: 'correct' | 'wrong';
}
