import './App.css';
import React from 'react'
import MediaInput from "./components/MediaUpload"
import VideoRecorder from "./components/VideoRecorder"
import AudioRecorder from "./components/AudioRecorder"

function App() {
  const { useState } = React
  const [recordOption, setRecordOption] = useState("")
  const [mediaOption, setMediaOption] = useState("")
  const toggleRecordOption = (type) => {
    return () => { 
      setRecordOption(type) 
    }
  }
  const toggleMediaOption = (type) => {

      if (type === mediaOption){
        setMediaOption("")
        setRecordOption("")
      }
      else {
        setMediaOption(type) 
        setRecordOption("")
      }
     
      
  }

  return (
    <div className="h-screen w-screen flex flex-col justify-top mt-8 item-center">
        <h1 className="text-4xl font-bold text-center">Select media option to Transcribe!</h1>
        <div className="flex space-x-16 item-center w-full justify-center mt-4 ">
            <div className='border p-2 rounded bg-gray-200 cursor-pointer w-20 text-center' onClick={() => {toggleMediaOption("record")}}>
              Record
              
            </div>
            <div className='border p-2 rounded bg-gray-200 cursor-pointer w-20 text-center' onClick={() => {toggleMediaOption("upload")}}>
              Upload
            </div>
        </div>
        <div>
          {mediaOption === "upload" && <MediaInput/>}
          {mediaOption === "record" && recordOption === '' && <div className="flex space-x-8 item-center w-full justify-center mt-16 ">
            <div className='border-2 p-2 rounded bg-gray-200 cursor-pointer w-20 text-center border-black' onClick={toggleRecordOption("video")}>Video</div>
            <div className='border-2 p-2 rounded bg-gray-200 cursor-pointer w-20 text-center  border-black' onClick={toggleRecordOption("audio")}>Audio</div>
            
            </div>}
          {recordOption === "video" && <VideoRecorder/>}
          {recordOption === "audio" && <AudioRecorder/>}
        </div>
    </div>
  );
}

export default App;
