// TarsWidget.tsx — Toggle wrapper for TARS chatbot
import { useState } from 'react';
import TarsChat from './TarsChat';
import TarsMonolith from './TarsMonolith';

export default function TarsWidget() {
  const [isOpen, setIsOpen] = useState(false);

  return isOpen
    ? <TarsChat onClose={() => setIsOpen(false)} />
    : <TarsMonolith onOpen={() => setIsOpen(true)} />;
}
