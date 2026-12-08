import React from 'react';
import { ExecutiveMessenger } from '@/components/network/ExecutiveMessenger';

export const Messages: React.FC = () => {
  return (
    <div className="w-full h-[calc(100vh-68px)] overflow-hidden flex flex-col bg-slate-50 dark:bg-background p-2 sm:p-3">
      <ExecutiveMessenger />
    </div>
  );
};

export default Messages;
