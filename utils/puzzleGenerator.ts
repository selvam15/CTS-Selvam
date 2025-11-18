import { SymbolType, Grid, Puzzle, Difficulty } from '../types';

const ALL_SYMBOLS = [SymbolType.SQUARE, SymbolType.CIRCLE, SymbolType.TRIANGLE, SymbolType.PLUS, SymbolType.STAR];

// Fisher-Yates shuffle algorithm
function shuffle<T,>(array: T[]): T[] {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}

export const generatePuzzle = (size: Difficulty): Puzzle => {
  const symbols = shuffle(ALL_SYMBOLS).slice(0, size);

  // 1. Create a valid Latin Square (the solution grid)
  let solutionGrid: SymbolType[][] = [];
  const firstRow = [...symbols];
  for (let i = 0; i < size; i++) {
    const newRow = [...firstRow.slice(i), ...firstRow.slice(0, i)];
    solutionGrid.push(newRow);
  }

  // 2. Randomize the grid by shuffling rows and columns
  solutionGrid = shuffle(solutionGrid);
  
  let transposed = solutionGrid[0].map((_, colIndex) => solutionGrid.map(row => row[colIndex]));
  transposed = shuffle(transposed);
  
  solutionGrid = transposed[0].map((_, colIndex) => transposed.map(row => row[colIndex]));

  // 3. Pick a random cell to be the missing one
  const missingRow = Math.floor(Math.random() * size);
  const missingCol = Math.floor(Math.random() * size);

  const correctAnswer = solutionGrid[missingRow][missingCol];
  
  // 4. Initialize puzzle grid with all cells empty
  const puzzleGrid: Grid = Array(size).fill(null).map(() => Array(size).fill('EMPTY'));
  
  // 5. Create a challenging but solvable path by providing partial clues
  // in the missing symbol's row and column, forcing two-step deduction.
  puzzleGrid[missingRow][missingCol] = null; // Place the '?'

  // Determine the indices of cells available for clues in the row and column
  const availableRowIndices = [...Array(size).keys()].filter(c => c !== missingCol);
  const availableColIndices = [...Array(size).keys()].filter(r => r !== missingRow);

  // Shuffle them to pick random cells for clues
  const shuffledRowIndices = shuffle(availableRowIndices);
  const shuffledColIndices = shuffle(availableColIndices);

  // Decide how many clues to give. Leaving one extra blank space in each line
  // makes it challenging but guarantees a logical path.
  // For a 3x3, this gives one clue in the row and one in the column.
  const numRowClues = Math.max(1, size - 2);
  const numColClues = Math.max(1, size - 2);

  // Place the row clues
  for (let i = 0; i < numRowClues; i++) {
    const c = shuffledRowIndices[i];
    puzzleGrid[missingRow][c] = solutionGrid[missingRow][c];
  }

  // Place the column clues
  for (let i = 0; i < numColClues; i++) {
    const r = shuffledColIndices[i];
    puzzleGrid[r][missingCol] = solutionGrid[r][missingCol];
  }


  // 6. Sparsely populate the rest of the grid with non-conflicting symbols from the solution
  const fillProbability = 0.35;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (puzzleGrid[r][c] === 'EMPTY' && Math.random() < fillProbability) {
        puzzleGrid[r][c] = solutionGrid[r][c];
      }
    }
  }

  // 7. Ensure the puzzle isn't too sparse (at least one symbol outside the hint line)
  const symbolCount = puzzleGrid.flat().filter(cell => typeof cell === 'string' && cell !== 'EMPTY').length;
  if (symbolCount < size) {
      return generatePuzzle(size); // Regenerate if too empty
  }

  // 8. Generate answer options
  const wrongAnswers = symbols.filter(s => s !== correctAnswer);
  const shuffledWrong = shuffle(wrongAnswers).slice(0, 3);
  const options = shuffle([...shuffledWrong, correctAnswer]);

  return {
    grid: puzzleGrid,
    options,
    correctAnswer
  };
};
