from __future__ import annotations

import os
import json
from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__, static_folder="public", static_url_path="/performance-predictor")
CORS(app)

api_key = os.getenv("OPENAI_API_KEY")
model = os.getenv("OPENAI_MODEL", "gpt-5-nano")

client = OpenAI(api_key=api_key) if api_key else None

@app.get("/performance-predictor/")
def index():
    return send_from_directory("public", "index.html")

@app.post("/performance-predictor/api/predict")
def predict():
    data = request.get_json(silent=True) or {}

    caption = (data.get("caption") or "").strip()
    platform = (data.get("platform") or "Instagram").strip()
    audience = (data.get("audience") or "").strip()
    language = (data.get("language") or "English").strip() or "English"

    if not api_key or client is None:
        return jsonify({"error": "OpenAI API key is not configured."}), 500

    if not caption:
        return jsonify({"error": "Caption text is required for prediction."}), 400

    prompt = (
        f"Analyze this social media post for {platform}.\n\n"
        f"Caption: {caption}\n"
        f"Target Audience: {audience}\n"
        f"Language: {language}\n\n"
        "Please evaluate the post and provide the following in JSON format:\n"
        "1. 'score': An estimated engagement prediction score out of 100.\n"
        "2. 'tone': Brief feedback on the tone of the post.\n"
        "3. 'suggestions': A list of 3-5 specific improvements to increase engagement.\n\n"
        "Important: Return ONLY the JSON object."
    )

    try:
        response = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": "You are a social media data analyst and strategist."},
                {"role": "user", "content": prompt}
            ],
            response_format={"type": "json_object"}
        )
        
        result_text = response.choices[0].message.content.strip()
        result = json.loads(result_text)
        
        return jsonify(result)
    except Exception as exc:
        return jsonify({"error": str(exc) or "Unexpected error during prediction."}), 500

if __name__ == "__main__":
    port = int(os.getenv("PORT", "3006"))
    app.run(host="0.0.0.0", port=port)
