import os
from flask import Flask, request, send_file
from TTS.api import TTS
import io

# --- Model Loading ---
# This is the important part. We load the model only ONCE when the server starts.
# This can take a few seconds to a minute.
print("Loading Coqui TTS model...")
# You can point this to the path of your trained model folder
model_name = "tts_models/en/ljspeech/tacotron2-DDC" 
tts = TTS(model_name)
print("Model loaded successfully!")
# --- End Model Loading ---


app = Flask(__name__)

@app.route('/api/tts', methods=['POST'])
def generate_speech():
    """
    API endpoint to generate speech from text.
    Expects a JSON payload with a "text" key.
    e.g., {"text": "Hello world"}
    """
    try:
        data = request.get_json()
        text_to_speak = data.get('text')

        if not text_to_speak:
            return "Error: No text provided", 400

        print(f"Generating speech for: {text_to_speak}")

        # Generate speech to a file-like object in memory
        wav_buffer = io.BytesIO()
        tts.tts_to_file(text=text_to_speak, file_path=wav_buffer)
        wav_buffer.seek(0) # Rewind the buffer to the beginning

        # Send the audio data back as a WAV file
        return send_file(
            wav_buffer,
            mimetype="audio/wav",
            as_attachment=False # This tells the browser to play it, not download it
        )

    except Exception as e:
        print(f"An error occurred: {e}")
        return "Internal Server Error", 500

if __name__ == '__main__':
    # Runs the server on http://127.0.0.1:5001
    # We use port 5001 to avoid conflicts with other potential services.
    print("Starting Flask server on http://127.0.0.1:5001")
    app.run(port=5001, debug=True)