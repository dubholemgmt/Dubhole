import React from 'react';
import { ProposalStatus } from '../types';
import { useLanguage } from '../context/LanguageContext';

interface ProposalStatusEditorProps {
  status: ProposalStatus;
  onStatusChange: (newStatus: ProposalStatus) => void;
}

export const statusClasses = {
    [ProposalStatus.Draft]: 'bg-gray-500/20 text-gray-300 border-gray-500/50',
    [ProposalStatus.Sent]: 'bg-blue-500/20 text-blue-300 border-blue-500/50',
    [ProposalStatus.Accepted]: 'bg-green-500/20 text-green-300 border-green-500/50',
    [ProposalStatus.Declined]: 'bg-red-500/20 text-red-300 border-red-500/50',
    [ProposalStatus.Archived]: 'bg-gray-700/20 text-gray-400 border-gray-700/50',
};

export const ProposalStatusEditor: React.FC<ProposalStatusEditorProps> = ({ status, onStatusChange }) => {
  const { t } = useLanguage();
  
  const handleChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    onStatusChange(event.target.value as ProposalStatus);
  };

  const statusTranslations: Record<ProposalStatus, string> = {
    [ProposalStatus.Draft]: t('proposalStatusDraft'),
    [ProposalStatus.Sent]: t('proposalStatusSent'),
    [ProposalStatus.Accepted]: t('proposalStatusAccepted'),
    [ProposalStatus.Declined]: t('proposalStatusDeclined'),
    [ProposalStatus.Archived]: t('proposalStatusArchived'),
  }

  return (
    <select
      value={status}
      onChange={handleChange}
      className={`px-2 py-1 text-xs font-semibold rounded-full appearance-none cursor-pointer border focus:outline-none focus:ring-2 focus:ring-brand-primary ${statusClasses[status]}`}
      // Stop click propagation to prevent card-level clicks if any are added later
      onClick={(e) => e.stopPropagation()} 
    >
      {Object.values(ProposalStatus)
        .filter(s => s !== ProposalStatus.Archived)
        .map(s => (
        <option key={s} value={s} className="bg-brand-surface text-brand-text-light font-bold">
          {statusTranslations[s]}
        </option>
      ))}
    </select>
  );
};