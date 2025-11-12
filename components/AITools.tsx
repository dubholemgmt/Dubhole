import React, { useState } from 'react';
import { generateImage, analyzeImage, complexQuery, textToSpeech } from '../services/geminiService';
import { Card, CardHeader, CardContent } from './ui/Card';
import { Button } from './ui/Button';
import { SpeakerIcon } from './icons/SpeakerIcon';
import { useLanguage } from '../context/LanguageContext';

const AiToolCard: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <Card>
        <CardHeader>{title}</CardHeader>
        <CardContent>{children}</CardContent>
    </Card>
);

const ResultDisplay: React.FC<{ result: string, onSpeak?: (text: string) => void }> = ({ result, onSpeak }) => {
    if (!result) return null;
    return (
        <div className="mt-4 p-4 bg-brand-secondary/30 rounded-lg relative">
            <p className="whitespace-pre-wrap">{result}</p>
            {onSpeak && (
                 <button onClick={() => onSpeak(result)} className="absolute top-2 right-2 text-brand-text-dark hover:text-brand-primary transition-colors">
                    <SpeakerIcon className="w-5 h-5" />
                </button>
            )}
        </div>
    );
}

export const AITools: React.FC = () => {
    const { t } = useLanguage();
    // State for Image Generation
    const [imagePrompt, setImagePrompt] = useState('A futuristic, neon-lit concert poster for a techno DJ in a warehouse');
    const [aspectRatio, setAspectRatio] = useState('1:1');
    const [generatedImage, setGeneratedImage] = useState('');
    const [isGeneratingImage, setIsGeneratingImage] = useState(false);
    const [imageGenError, setImageGenError] = useState('');

    // State for Image Analysis
    const [analysisPrompt, setAnalysisPrompt] = useState('Critique this flyer design for a music festival. What can be improved?');
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [analysisResult, setAnalysisResult] = useState('');
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysisError, setAnalysisError] = useState('');

    // State for Marketing Copy Generation
    const [eventName, setEventName] = useState('Warehouse Rave');
    const [eventGenre, setEventGenre] = useState('Techno');
    const [eventDate, setEventDate] = useState('2024-12-31');
    const [eventLocation, setEventLocation] = useState('Berlin, DE');
    const [eventDescription, setEventDescription] = useState('An underground techno event featuring top local DJs in an abandoned warehouse.');
    const [marketingCopy, setMarketingCopy] = useState('');
    const [isGeneratingCopy, setIsGeneratingCopy] = useState(false);
    const [copyGenError, setCopyGenError] = useState('');

    // State for Contract Generation
    const [contractEventName, setContractEventName] = useState('Warehouse Rave');
    const [contractArtistName, setContractArtistName] = useState('DJ Nova');
    const [contractDate, setContractDate] = useState('2024-09-15');
    const [contractTime, setContractTime] = useState('11 PM - 1 AM');
    const [contractFee, setContractFee] = useState('5000');
    const [contractTerms, setContractTerms] = useState('Artist requires 2x Pioneer CDJ-3000s and 1x Pioneer DJM-900NXS2 mixer. Hospitality: 1 bottle of Grey Goose, assorted mixers, and a fruit platter. Cancellation by promoter within 14 days of the event results in a 50% cancellation fee.');
    const [contractResult, setContractResult] = useState('');
    const [isGeneratingContract, setIsGeneratingContract] = useState(false);
    const [contractGenError, setContractGenError] = useState('');

    // State for Complex Query
    const [complexPrompt, setComplexPrompt] = useState('Develop a comprehensive marketing and logistics plan for a 3-day music festival with a budget of $500,000, targeting fans of indie rock.');
    const [complexResult, setComplexResult] = useState('');
    const [isThinking, setIsThinking] = useState(false);
    const [thinkingError, setThinkingError] = useState('');
    
    // TTS State
    const [isSpeaking, setIsSpeaking] = useState(false);

    const handleGenerateImage = async () => {
        if (!imagePrompt) return;
        setIsGeneratingImage(true);
        setImageGenError('');
        setGeneratedImage('');
        try {
            const imageUrl = await generateImage(imagePrompt, aspectRatio);
            setGeneratedImage(imageUrl);
        } catch (e) {
            setImageGenError(t('error'));
            console.error(e);
        } finally {
            setIsGeneratingImage(false);
        }
    };

    const handleAnalyzeImage = async () => {
        if (!analysisPrompt || !imageFile) return;
        setIsAnalyzing(true);
        setAnalysisError('');
        setAnalysisResult('');
        try {
            const response = await analyzeImage(analysisPrompt, imageFile);
            setAnalysisResult(response.text);
        } catch (e) {
            setAnalysisError(t('error'));
            console.error(e);
        } finally {
            setIsAnalyzing(false);
        }
    };

    const handleGenerateCopy = async () => {
        if (!eventName || !eventGenre || !eventDate || !eventLocation) return;
        setIsGeneratingCopy(true);
        setCopyGenError('');
        setMarketingCopy('');
        
        const prompt = `
            Generate compelling marketing copy for an event with the following details:
            - Event Name: ${eventName}
            - Genre: ${eventGenre}
            - Date: ${eventDate}
            - Location: ${eventLocation}
            - Description: ${eventDescription}

            Produce two versions of the copy:
            1. A short, punchy version for social media (e.g., Instagram, Twitter) including relevant hashtags.
            2. A longer, more detailed version suitable for a press release or event website.
        `;

        try {
            const response = await complexQuery(prompt);
            setMarketingCopy(response.text);
        } catch (e) {
            setCopyGenError(t('error'));
            console.error(e);
        } finally {
            setIsGeneratingCopy(false);
        }
    };

    const handleGenerateContract = async () => {
        if (!contractEventName || !contractArtistName || !contractDate || !contractFee) return;
        setIsGeneratingContract(true);
        setContractGenError('');
        setContractResult('');
        
        const prompt = `
            Act as a legal assistant specializing in entertainment law. Generate a simple but professional-looking performance agreement based on the following details. 
            The tone should be formal and clear. Ensure all key terms are included. 
            Add standard clauses for liability, force majeure, and payment terms. 
            Include signature lines for both parties (the Promoter and the Artist/Supplier).

            **Contract Details:**
            - **Event Name:** ${contractEventName}
            - **Artist/Supplier Name:** ${contractArtistName}
            - **Performance Date:** ${contractDate}
            - **Performance Time:** ${contractTime}
            - **Total Fee:** $${contractFee}
            - **Additional Terms / Rider Details:** ${contractTerms}
        `;

        try {
            const response = await complexQuery(prompt);
            setContractResult(response.text);
        } catch (e) {
            setContractGenError(t('error'));
            console.error(e);
        } finally {
            setIsGeneratingContract(false);
        }
    };
    
    const handleComplexQuery = async () => {
        if (!complexPrompt) return;
        setIsThinking(true);
        setThinkingError('');
        setComplexResult('');
        try {
            const response = await complexQuery(complexPrompt);
            setComplexResult(response.text);
        } catch (e) {
            setThinkingError(t('error'));
            console.error(e);
        } finally {
            setIsThinking(false);
        }
    };

    const handleSpeak = async (text: string) => {
        if (isSpeaking) return;
        setIsSpeaking(true);
        try {
            await textToSpeech(text);
        } catch (e) {
            console.error("TTS failed", e);
            alert("Sorry, could not play audio.");
        } finally {
            setIsSpeaking(false);
        }
    };

    return (
        <div className="space-y-6">
            <AiToolCard title={t('generatePromoImage')}>
                <textarea
                    value={imagePrompt}
                    onChange={(e) => setImagePrompt(e.target.value)}
                    placeholder="Enter a prompt..."
                    className="w-full bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary focus:outline-none min-h-[80px]"
                />
                <div className="my-2">
                    <span className="mr-4 font-semibold">{t('aspectRatio')}:</span>
                    {['1:1', '16:9', '9:16', '4:3', '3:4'].map(ratio => (
                        <label key={ratio} className="mr-3">
                            <input type="radio" name="aspectRatio" value={ratio} checked={aspectRatio === ratio} onChange={(e) => setAspectRatio(e.target.value)} className="mr-1 accent-brand-primary" />
                            {ratio}
                        </label>
                    ))}
                </div>
                <Button onClick={handleGenerateImage} isLoading={isGeneratingImage}>{t('generate')}</Button>
                {imageGenError && <p className="text-red-400 mt-2">{imageGenError}</p>}
                {generatedImage && <img src={generatedImage} alt="Generated content" className="mt-4 rounded-lg max-w-sm mx-auto" />}
            </AiToolCard>

            <AiToolCard title={t('analyzeUploadedPhoto')}>
                <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => e.target.files && setImageFile(e.target.files[0])}
                    className="w-full text-sm text-brand-text-dark file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-brand-primary file:text-white hover:file:bg-brand-primary-hover"
                />
                <textarea
                    value={analysisPrompt}
                    onChange={(e) => setAnalysisPrompt(e.target.value)}
                    placeholder="Enter your analysis prompt..."
                    className="w-full bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary focus:outline-none min-h-[80px] mt-2"
                />
                <Button onClick={handleAnalyzeImage} isLoading={isAnalyzing} disabled={!imageFile}>{t('analyze')}</Button>
                {analysisError && <p className="text-red-400 mt-2">{analysisError}</p>}
                <ResultDisplay result={analysisResult} onSpeak={handleSpeak} />
            </AiToolCard>
            
            <AiToolCard title={t('generateEventMarketingCopy')}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                        <label className="block text-sm font-medium text-brand-text-dark mb-1">{t('eventName')}</label>
                        <input type="text" value={eventName} onChange={(e) => setEventName(e.target.value)} className="w-full bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary focus:outline-none" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-brand-text-dark mb-1">{t('musicGenre')}</label>
                        <input type="text" value={eventGenre} onChange={(e) => setEventGenre(e.target.value)} className="w-full bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary focus:outline-none" />
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-brand-text-dark mb-1">{t('date')}</label>
                        <input type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)} className="w-full bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary focus:outline-none" />
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-brand-text-dark mb-1">{t('location')}</label>
                        <input type="text" value={eventLocation} onChange={(e) => setEventLocation(e.target.value)} className="w-full bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary focus:outline-none" />
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-medium text-brand-text-dark mb-1">{t('descriptionOptional')}</label>
                    <textarea value={eventDescription} onChange={(e) => setEventDescription(e.target.value)} rows={2} className="w-full bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary focus:outline-none"></textarea>
                </div>
                <Button onClick={handleGenerateCopy} isLoading={isGeneratingCopy}>{t('generateCopy')}</Button>
                {copyGenError && <p className="text-red-400 mt-2">{copyGenError}</p>}
                <ResultDisplay result={marketingCopy} onSpeak={handleSpeak} />
            </AiToolCard>
            
            <AiToolCard title={t('generateEventContract')}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                        <label className="block text-sm font-medium text-brand-text-dark mb-1">{t('eventName')}</label>
                        <input type="text" value={contractEventName} onChange={(e) => setContractEventName(e.target.value)} className="w-full bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary focus:outline-none" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-brand-text-dark mb-1">{t('artistSupplierName')}</label>
                        <input type="text" value={contractArtistName} onChange={(e) => setContractArtistName(e.target.value)} className="w-full bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary focus:outline-none" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-brand-text-dark mb-1">{t('performanceDate')}</label>
                        <input type="date" value={contractDate} onChange={(e) => setContractDate(e.target.value)} className="w-full bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary focus:outline-none" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-brand-text-dark mb-1">{t('performanceTime')}</label>
                        <input type="text" value={contractTime} onChange={(e) => setContractTime(e.target.value)} className="w-full bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary focus:outline-none" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-brand-text-dark mb-1">{t('totalFee')}</label>
                        <input type="number" value={contractFee} onChange={(e) => setContractFee(e.target.value)} className="w-full bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary focus:outline-none" />
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-medium text-brand-text-dark mb-1">{t('keyTermsRider')}</label>
                    <textarea value={contractTerms} onChange={(e) => setContractTerms(e.target.value)} rows={4} className="w-full bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary focus:outline-none"></textarea>
                </div>
                <Button onClick={handleGenerateContract} isLoading={isGeneratingContract}>{t('generateContract')}</Button>
                {contractGenError && <p className="text-red-400 mt-2">{contractGenError}</p>}
                <ResultDisplay result={contractResult} onSpeak={handleSpeak} />
            </AiToolCard>

            <AiToolCard title={t('complexQueryThinkingMode')}>
                 <p className="text-sm mb-2">{t('complexQueryDescription')}</p>
                <textarea
                    value={complexPrompt}
                    onChange={(e) => setComplexPrompt(e.target.value)}
                    placeholder="Enter your complex prompt..."
                    className="w-full bg-brand-secondary border border-brand-secondary/50 rounded-lg p-2 focus:ring-2 focus:ring-brand-primary focus:outline-none min-h-[120px]"
                />
                <Button onClick={handleComplexQuery} isLoading={isThinking}>{t('submitWithThinking')}</Button>
                {thinkingError && <p className="text-red-400 mt-2">{thinkingError}</p>}
                <ResultDisplay result={complexResult} onSpeak={handleSpeak} />
            </AiToolCard>
        </div>
    );
};