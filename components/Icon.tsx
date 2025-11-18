
import React from 'react';
import { SymbolType } from '../types';

interface IconProps {
  symbol: SymbolType;
  className?: string;
}

const Icon: React.FC<IconProps> = ({ symbol, className = 'w-10 h-10' }) => {
  const commonProps = {
    className: `fill-current ${className}`,
    viewBox: '0 0 24 24',
  };

  switch (symbol) {
    case SymbolType.SQUARE:
      return <svg {...commonProps}><path d="M3 3h18v18H3z" /></svg>;
    case SymbolType.CIRCLE:
      return <svg {...commonProps}><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" /></svg>;
    case SymbolType.TRIANGLE:
      return <svg {...commonProps}><path d="M12 2L1 21h22L12 2z" /></svg>;
    case SymbolType.PLUS:
      return <svg {...commonProps}><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" /></svg>;
    case SymbolType.STAR:
      return <svg {...commonProps}><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" /></svg>;
    default:
      return null;
  }
};

export default Icon;
