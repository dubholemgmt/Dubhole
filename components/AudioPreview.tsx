import React from 'react';
import { TrashIcon } from './icons/TrashIcon';
import { PaperAirplaneIcon } from './icons/PaperAirplaneIcon';

interface AudioPreviewProps {
    audioURL: string;
    onDelete: () => void;
    onSend: () => void;
}

export const AudioPreview: React.FC<AudioPreviewProps> = ({ audioURL, onDelete, onSend }) => {
    return (
        <div className="flex items-center space-x-2 w-full">
            <button type="button" onClick={onDelete} className="text-red-500 hover:text-red-400 p-2 rounded-full transition-colors flex-shrink-0">
                <TrashIcon className="w-6 h-6" />
            </button>
            <div className="flex-grow bg-brand-secondary rounded-lg">
                <audio src={audioURL} controls className="w-full h-10" />
            </div>
            <button type="button" onClick={onSend} className="bg-brand-primary hover:bg-brand-primary-hover text-white p-2 rounded-full transition-colors flex-shrink-0">
                <PaperAirplaneIcon className="w-5 h-5" />
            </button>
        </div>
    );
};
