import React from "react";
import axios from 'axios';
import URLS from "../constants";

export default function MediaInput(props) {
  const { height } = props;

  const inputRef = React.useRef();

  const [source, setSource] = React.useState();
  const [file, setFile] = React.useState();
  const [text, setText] = React.useState('');
  const [error, setError] = React.useState();
  const [fileName, setFileName] = React.useState('');
  const [loading, setLoading] = React.useState(false); // State for loading indicator

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    const url = URL.createObjectURL(file);
    setSource(url);
    setFile(file);
    setText('');
    setFileName('');
  };

  const handleUpload = async (event) => {
    event.preventDefault();
  
    try {
      const formData = new FormData();
      formData.append('file', file);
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
      console.log(response);
      if (response.status === 200 && response.data.fileName) {
        setFileName(response.data.fileName);
      } else {
        setError('An error occurred while uploading the video.');
      }
    } catch (error) {
      // Error handling
    }
  };
  
  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true); // Set loading to true before making the request
    try {
      const response = await axios({
        headers: {
          'Content-Type': 'application/json',
          'Cross-Origin-Opener-Policy-Report-Only': 'same-origin'
        },
        method: 'post',
        url: URLS.apiBaseUrl.concat('transcribe'),
        data: JSON.stringify({ fileName, fileType: fileName.split('.')[1] === 'mp4' ? 'video' : 'audio' }),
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
      <div className="w-full max-w-md px-4">
        <input
          ref={inputRef}
          type="file"
          onChange={handleFileChange}
          accept=".mp4,.mp3"
          className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
        />
        <div className="flex flex-col items-center space-y-4 mt-4">
          {source && (
            <video controls src={source} className="w-full rounded-md shadow-lg mt-4"></video>
          )}
          {source && !fileName && !text && (
            <button onClick={handleUpload} className="bg-purple-500 text-white px-4 py-2 rounded-md mt-4">
              Upload
            </button>
          )}
          {fileName && !text && (
            <button onClick={handleSubmit} className="bg-indigo-500 text-white px-4 py-2 rounded-md mt-4">
              Transcribe
            </button>
          )}
          {/* Loader */}
          {loading && <div className="loader">Loading...</div>}
          {/* Text */}
          {text && (
            <div className="bg-gray-100 p-4 rounded-md w-full text-center mt-4">{text}</div>
          )}
        </div>
      </div>
    </div>
  );
}
