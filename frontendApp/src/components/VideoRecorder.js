import { useState, useRef } from "react";
import axios from 'axios';
import URLS from "../constants";

const VideoRecorder = () => {
    const [permission, setPermission] = useState(false);
    const [stream, setStream] = useState(null);
    const mediaRecorder = useRef(null);
    const liveVideoFeed = useRef(null);
    const [recordingStatus, setRecordingStatus] = useState("inactive");
    const [videoChunks, setVideoChunks] = useState([]);
    const [videoURL, setVideooURL] = useState('');
    const [recordedVideo, setRecordedVideo] = useState(null);
    const [fileName, setFileName] = useState('');
    const [text, setText] = useState('');
    const [error, setError] = useState();
    const [startTime, setStartTime] = useState(null);
    const [loading, setLoading] = useState(false);

    const getCameraPermission = async () => {
        setVideooURL('')
        setRecordedVideo(null);
        setFileName('')
        setText('')
        setError('')
        if ("MediaRecorder" in window) {
            try {
                const videoConstraints = {
                    audio: false,
                    video: true,
                };
                const audioConstraints = { audio: true };
                const audioStream = await navigator.mediaDevices.getUserMedia(
                    audioConstraints
                );
                const videoStream = await navigator.mediaDevices.getUserMedia(
                    videoConstraints
                );
                setPermission(true);
                const combinedStream = new MediaStream([
                    ...videoStream.getVideoTracks(),
                    ...audioStream.getAudioTracks(),
                ]);
                setStream(combinedStream);
                if (liveVideoFeed.current && videoStream) {
                    liveVideoFeed.current.srcObject = videoStream;
                }
            } catch (err) {
                alert(err.message);
            }
        } else {
            alert("The MediaRecorder API is not supported in your browser.");
        }
    };

    const startRecording = async () => {
        setRecordingStatus("recording");
        const media = new MediaRecorder(stream, { mimeType: "video/webm;codecs=h264" });
        mediaRecorder.current = media;
        mediaRecorder.current.start();
        const timeStamp = Date.now();
        setStartTime(timeStamp);
        let localVideoChunks = [];
        mediaRecorder.current.ondataavailable = (event) => {
            if (typeof event.data === "undefined") return;
            if (event.data.size === 0) return;
            localVideoChunks.push(event.data);
        };
        setVideoChunks(localVideoChunks);
    };

    const stopRecording = () => {
        setPermission(false);
        setRecordingStatus("inactive");
        mediaRecorder.current.stop();
        const duration = Date.now() - startTime;
        mediaRecorder.current.onstop = () => {
            const videoBlob = new Blob(videoChunks, { type: 'video/mp4' });
            const file = new File([videoBlob], 'test123.mp4');
            const videoUrl = URL.createObjectURL(videoBlob);
            setRecordedVideo(file);
            setVideooURL(videoUrl);
            setVideoChunks([]);
        };
    };

    const stopCamera = () => {
        const tracks = stream.getTracks();
        tracks.forEach((track) => {
            track.stop();
        });
        setPermission(false);
    };

    const handleUpload = async (event) => {
        event.preventDefault();
        setLoading(true);
        try {
            const formData = new FormData();
            formData.append('file', recordedVideo);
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
            setLoading(false);
        }
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setLoading(true);
        try {
            const response = await axios({
                headers: {
                    'Content-Type': 'application/json',
                },
                method: 'post',
                url: URLS.apiBaseUrl.concat('transcribe'),
                data: JSON.stringify({ fileName, fileType: 'video' }),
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
            setLoading(false);
        }
    };

    return (
      <div className="flex flex-col items-center w-full mt-16">
      <div className="text-center text-xl font-bold mb-8">Video Recorder</div>
      <main className="w-full max-w-md px-4">
          <div className="flex flex-col items-center space-y-4">
              {!permission ? (
                  <button onClick={getCameraPermission} className="bg-blue-500 text-white px-4 py-2 rounded-md">
                      Get Camera
                  </button>
              ) : null}
              {permission && recordingStatus === "inactive" && (
                  <button onClick={stopCamera} className="bg-red-500 text-white px-4 py-2 rounded-md">
                      Stop Camera
                  </button>
              )}
              {permission && recordingStatus === "inactive" ? (
                  <button onClick={startRecording} className="bg-green-500 text-white px-4 py-2 rounded-md">
                      Start Recording
                  </button>
              ) : null}
              {recordingStatus === "recording" ? (
                  <button onClick={stopRecording} className="bg-yellow-500 text-white px-4 py-2 rounded-md">
                      Stop Recording
                  </button>
              ) : null}
          </div>
          {recordedVideo ? (
              <div className="flex flex-col items-center space-y-4 mt-8">
                  <video src={videoURL} controls className="w-full rounded-md shadow-lg"></video>
                  <button onClick={handleUpload} className="bg-purple-500 text-white px-4 py-2 rounded-md">
                      Upload
                  </button>
                  {loading ? (
                      <div className="bg-gray-100 p-4 rounded-md w-full text-center">Loading...</div>
                  ) : (
                      <>
                          {fileName && (
                              <button onClick={handleSubmit} className="bg-indigo-500 text-white px-4 py-2 rounded-md">
                                  Transcribe
                              </button>
                          )}
                          {text && <div className="bg-gray-100 p-4 rounded-md w-full text-center">{text}</div>}
                      </>
                  )}
              </div>
          ) : null}
      </main>
  </div>
    )
}
export default VideoRecorder
