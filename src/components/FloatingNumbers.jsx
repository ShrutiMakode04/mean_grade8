import { useEffect, useState } from 'react';

const SYMBOLS = ['x̄', 'Σ', '÷', '+', '=', '7', '14', '21', '3', '9', 'n', 'μ', '∑', '5', '12'];

export default function FloatingNumbers() {
  const [items, setItems] = useState([]);
  useEffect(() => {
    const list = Array.from({ length: 20 }, (_, i) => ({
      id: i,
      symbol: SYMBOLS[i % SYMBOLS.length],
      x: Math.random() * 100,
      delay: Math.random() * 15,
      duration: 15 + Math.random() * 15,
      size: 2.5 + Math.random() * 2,
    }));
    setItems(list);
  }, []);
  return (
    <div className="floating-numbers">
      {items.map(item => (
        <div
          key={item.id}
          className="floating-number"
          style={{
            left: `${item.x}%`,
            animationDelay: `${item.delay}s`,
            animationDuration: `${item.duration}s`,
            fontSize: `${item.size}rem`,
          }}
        >
          {item.symbol}
        </div>
      ))}
    </div>
  );
}
