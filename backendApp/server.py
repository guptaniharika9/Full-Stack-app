from flask import Flask, request, jsonify
from flask_cors import CORS
import moviepy.editor as mp
import whisper
import os
import json

video_dir = './static/videos/'
audio_dir = './static/audios/'

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "http://localhost:3000"}})

@app.route('/')
def hello():
    return 'Hello, welcome to the application!'

ALLOWED_EXTENSIONS= ['mp4','mp3','wav']

def allowed_files(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@app.route('/upload', methods=['POST'])
def upload():
    if 'file' not in request.files:
        return "No File Found."

    file = request.files['file']    
    if file.filename == "":
        return "No File Selected." 
    
    if file and allowed_files(file.filename):
        dir_path = video_dir if file.filename.rsplit('.', 1)[1].lower() in ['mp4'] else audio_dir
        file_path = os.path.join(dir_path, file.filename)
        file.save(file_path)  
        return jsonify({ 'fileName': file.filename })
    
    return "Invalid File."


@app.route('/transcribe', methods=['POST'])
def videoToTranscript():
    try:
        data = json.loads(request.data)
        if 'fileName' not in data:
            return jsonify({'error': 'No file provided'}), 400
        filename = data['fileName']
        fileType = data['fileType']
        if filename == '':
            return jsonify({'error': 'No file selected'}), 400

        model = whisper.load_model('base')

        path = os.path.join(audio_dir, filename) if fileType == 'audio' else os.path.join(video_dir, filename)
        text = model.transcribe(path)['text']
        os.remove(path)
        return jsonify({'text': text })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500    


if __name__ == '__main__':
    app.run(debug=True, host='127.0.0.1', port=5000)   