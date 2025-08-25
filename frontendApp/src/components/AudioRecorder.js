import { useState, useRef } from "react";
import axios from 'axios';
import URLS from "../constants";

const mimeType = "audio/mp3";

const AudioRecorder = () => {
    const [permission, setPermission] = useState(false);
    const [stream, setStream] = useState(null);
    const mediaRecorder = useRef(null);
    const [recordingStatus, setRecordingStatus] = useState("inactive");
    const [audioChunks, setAudioChunks] = useState([]);
    const [audioUrl, setAudioUrl] = useState('');
    const [audio, setAudio] = useState(null);
    const [fileName, setFileName] = useState('');
    const [text, setText] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false); // New loading state

    const getMicrophonePermission = async () => {
        if ("MediaRecorder" in window) {
            try {
                const streamData = await navigator.mediaDevices.getUserMedia({
                    audio: true,
                    video: false,
                });
                setPermission(true);
                setStream(streamData);
            } catch (err) {
                setError(err.message);
            }
        } else {
            setError("The MediaRecorder API is not supported in your browser.");
        }
    };

    const startRecording = async () => {
        setAudioUrl('')
        setAudio(null)
        setFileName('')
        setText('')
        setError('')
        setRecordingStatus("recording");
        const media = new MediaRecorder(stream, { type: mimeType });
        mediaRecorder.current = media;
        mediaRecorder.current.start();
        let localAudioChunks = [];
        mediaRecorder.current.ondataavailable = (event) => {
            if (typeof event.data === "undefined") return;
            if (event.data.size === 0) return;
            localAudioChunks.push(event.data);
        };
        setAudioChunks(localAudioChunks);
    };

    const stopRecording = () => {
        setRecordingStatus("inactive");
        mediaRecorder.current.stop();
        mediaRecorder.current.onstop = () => {
            const audioBlob = new Blob(audioChunks, { type: mimeType });
            const file = new File([audioBlob], 'test123.mp3');
            const audioUrl = URL.createObjectURL(audioBlob);
            setAudio(file);
            setAudioUrl(audioUrl);
            setAudioChunks([]);
        };
    };

    const handleUpload = async (event) => {
        event.preventDefault();
        setLoading(true); // Set loading to true before making the upload request
        try {
            const formData = new FormData();
            formData.append('file', audio);
            const response = await axios({
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'Cross-Origin-Opener-Policy-Report-Only': 'same-origin'
                },
                method: 'post',
                url: URLS.apiBaseUrl.concat('upload'),
                data: formData,
                timeout: 500000,
            });
            if (response.status === 200 && response.data.fileName) {
                setFileName(response.data.fileName);
            } else {
                setError('An error occurred while uploading the video.');
            }
        } catch (error) {
            // Error handling
        } finally {
            setLoading(false); // Set loading to false after request completes (whether success or failure)
        }
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setLoading(true); // Set loading to true before making the transcription request
        try {
            const response = await axios({
                headers: {
                    'Content-Type': 'application/json',
                    'Cross-Origin-Opener-Policy-Report-Only': 'same-origin'
                },
                method: 'post',
                url: URLS.apiBaseUrl.concat('transcribe'),
                data: JSON.stringify({ fileName, fileType: 'audio' }),
                timeout: 500000,
            });
            if (response.status === 200 && response.data.text) {
                setText(response.data.text);
            } else {
                setError('An error occurred while transcribing the video.');
            }
        } catch (error) {
            // Error handling
        } finally {
            setLoading(false); // Set loading to false after request completes (whether success or failure)
        }
    };

    return (
        <div className="flex flex-col items-center w-full mt-16">
            <div className="text-center text-xl font-bold mb-8">Audio Recorder</div>
            <main className="w-full max-w-md px-4">
                <div className="flex flex-col items-center space-y-4">
                    {!permission && (
                        <button onClick={getMicrophonePermission} className="bg-blue-500 text-white px-4 py-2 rounded-md">
                            Get Microphone
                        </button>
                    )}
                    {permission && recordingStatus === "inactive" ? (
                        <button onClick={startRecording} className="bg-green-500 text-white px-4 py-2 rounded-md">
                            Start Recording
                        </button>
                    ) : null}
                    {permission && recordingStatus === "recording" ? (
                        <button onClick={stopRecording} className="bg-red-500 text-white px-4 py-2 rounded-md">
                            Stop Recording
                        </button>
                    ) : null}
                </div>
                {audio ? (
                    <div className="flex flex-col items-center space-y-4 mt-8">
                        <audio src={audioUrl} controls className="w-full rounded-md shadow-lg"></audio>
                        <button onClick={handleUpload} className="bg-purple-500 text-white px-4 py-2 rounded-md">
                            Upload
                        </button>
                        {fileName && (
                            <button onClick={handleSubmit} className="bg-indigo-500 text-white px-4 py-2 rounded-md">
                                Transcribe
                            </button>
                        )}
                        {loading && <div>Loading...</div>} {/* Loader */}
                        {text && <div className="bg-gray-100 p-4 rounded-md w-full text-center">{text}</div>}
                    </div>
                ) : null}
            </main>
        </div>
    );
};

export default AudioRecorder;
