import React from 'react'
import "./style.css"
import MediaInput from "./MediaUpload"
import VideoRecorder from "./VideoRecorder"
import AudioRecorder from "./AudioRecorder"

export default function App() {
  const { useState } = React
  let [recordOption, setRecordOption] = useState("")
  let [mediaOption, setMediaOption] = useState("")
  
  const toggleRecordOption = (type) => {
    return () => { 
      setRecordOption(type) 
    }
  }
  const toggleMediaOption = (type) => {
    return () => { 
      setMediaOption(type) 
      setRecordOption("")
    }
  }
  
  return (
    <div>
        <h1>Select media option to Transcribe!</h1>
        <div className="button-flex bg-black">
            <button onClick={toggleMediaOption("record")}>
              Record
            </button>
            <button onClick={toggleMediaOption("upload")}>
              Upload
            </button>
        </div>
        <div>
          {mediaOption === "upload" && <MediaInput/>}
          {mediaOption === "record" && <div><button onClick={toggleRecordOption("video")}>Video</button><button onClick={toggleRecordOption("audio")}>Audio</button></div>}
          {recordOption === "video" && <VideoRecorder/>}
          {recordOption === "audio" && <AudioRecorder/>}
        </div>
    </div>
  )
}