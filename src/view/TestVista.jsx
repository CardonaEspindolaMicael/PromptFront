// src/components/ImageToHtmlConverter.js

import React, { useState, useRef } from 'react';
import axios from 'axios';

// A simple spinner component for loading states
const Spinner = () => (
    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
);

// I've renamed the component back to a more descriptive name
export const TestVista = () => {
    const [apiKey, setApiKey] = useState('');
    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [generatedHtml, setGeneratedHtml] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    // REMOVED: const [viewMode, setViewMode] = useState('preview');
    const envURl = process.env.REACT_APP_BASE_URL;

    const fileInputRef = useRef(null);

    const handleFileChange = (event) => {
        const file = event.target.files[0];
        if (file) {
            if (file.type === 'image/jpeg' || file.type === 'image/png') {
                setSelectedFile(file);
                setPreviewUrl(URL.createObjectURL(file));
                setError(null);
            } else {
                setError('Please upload a valid JPG or PNG image.');
                setSelectedFile(null);
                setPreviewUrl(null);
            }
        }
    };

    const handleDrop = (event) => {
        event.preventDefault();
        const file = event.dataTransfer.files[0];
        handleFileChange({ target: { files: [file] } });
    };

    const handleDragOver = (event) => {
        event.preventDefault();
    };

    const handleSubmit = async () => {
        if (!selectedFile || !apiKey) {
            setError('Please provide both an API Key and an image file.');
            return;
        }

        setIsLoading(true);
        setError(null);
        setGeneratedHtml('');

        const formData = new FormData();
        formData.append('image', selectedFile);

        try {
            const response = await axios.post(`${envURl}/ai-gemini/image-to-html/${apiKey}`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            setGeneratedHtml(response.data);
        } catch (err) {
            const errorMessage = err.response?.data?.error || 'An unexpected error occurred.';
            setError(`Failed to generate HTML: ${errorMessage}`);
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    // --- NEW FUNCTION TO HANDLE OPENING THE PREVIEW ---
    const handleOpenPreview = () => {
        if (!generatedHtml) return;

        // Construct the full HTML content for the new tab
        const fullHtml = `
            <html>
                <head>
                    <title>Generated HTML Preview</title>
                    <script src="https://cdn.tailwindcss.com"></script>
                </head>
                <body class="bg-gray-100">
                    ${generatedHtml}
                </body>
            </html>
        `;

        const newWindow = window.open();
        if (newWindow) {
            newWindow.document.write(fullHtml);
            newWindow.document.close();
        } else {
            // This can happen if popups are blocked
            setError('Could not open preview tab. Please disable your popup blocker for this site.');
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
                <header className="text-center mb-10">
                    <h1 className="text-4xl font-bold text-gray-800">Image to HTML Converter</h1>
                    <p className="mt-2 text-lg text-gray-600">Upload a design or sketch and let AI do the coding.</p>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Input & Controls Section (No changes here) */}
                    <div className="bg-white p-6 rounded-lg shadow-md">
                        <h2 className="text-2xl font-semibold text-gray-700 mb-4">1. Configure & Upload</h2>
                        
                        <div className="mb-6">
                            <label htmlFor="apiKey" className="block text-sm font-medium text-gray-700 mb-1">
                                Gemini API Key
                            </label>
                            <input
                                type="password"
                                id="apiKey"
                                value={apiKey}
                                onChange={(e) => setApiKey(e.target.value)}
                                placeholder="Enter your API key"
                                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>

                        <div className="mb-6">
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Upload Image (JPG or PNG)
                            </label>
                            <div 
                                className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md cursor-pointer hover:border-blue-500"
                                onClick={() => fileInputRef.current.click()}
                                onDrop={handleDrop}
                                onDragOver={handleDragOver}
                            >
                                <div className="space-y-1 text-center">
                                    <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                                        <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                    <div className="flex text-sm text-gray-600">
                                        <p className="pl-1">Drag & drop a file or <span className="font-medium text-blue-600">click to upload</span></p>
                                    </div>
                                    <p className="text-xs text-gray-500">PNG, JPG up to 10MB</p>
                                </div>
                            </div>
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFileChange}
                                className="hidden"
                                accept="image/png, image/jpeg"
                            />
                        </div>

                        {previewUrl && (
                            <div className="mb-6 text-center">
                                <p className="text-sm font-medium text-gray-700 mb-2">Image Preview:</p>
                                <img src={previewUrl} alt="Selected preview" className="max-h-48 inline-block rounded-md shadow-lg" />
                            </div>
                        )}
                        
                        <button
                            onClick={handleSubmit}
                            disabled={isLoading || !apiKey || !selectedFile}
                            className="w-full flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
                        >
                            {isLoading && <Spinner />}
                            {isLoading ? 'Generating...' : 'Generate HTML'}
                        </button>

                        {error && <p className="mt-4 text-sm text-red-600 bg-red-100 p-3 rounded-md">{error}</p>}
                    </div>

                    {/* --- MODIFIED OUTPUT SECTION --- */}
                    <div className="bg-white p-6 rounded-lg shadow-md">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-2xl font-semibold text-gray-700">2. Result (Code)</h2>
                            {generatedHtml && (
                                <button
                                    onClick={handleOpenPreview}
                                    className="px-4 py-2 text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
                                >
                                    Open Preview in New Tab
                                </button>
                            )}
                        </div>

                        <div className="w-full h-[60vh] border border-gray-300 rounded-md bg-gray-900 text-white overflow-auto">
                            {!generatedHtml ? (
                                <div className="flex items-center justify-center h-full text-gray-500">
                                    Generated HTML will appear here...
                                </div>
                            ) : (
                                <pre className="p-4 text-sm whitespace-pre-wrap break-words">
                                    <code>{generatedHtml}</code>
                                </pre>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};