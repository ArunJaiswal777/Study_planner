import requests
from flask import Blueprint, current_app, render_template, request
from app.utils.auth_utils import login_required

ai_bp = Blueprint("ai", __name__)


@ai_bp.route("/assistant")
@login_required
def assistant():
    return render_template("assistant.html")


@ai_bp.route("/api/chat", methods=["POST"])
@login_required
def api_chat():
    data = request.json or {}
    user_message = data.get("message", "")
    api_key = data.get("api_key") or current_app.config.get("GROQ_API_KEY", "")

    if not api_key:
        return {"reply": "Please configure GROQ_API_KEY on the server or provide an API Key."}

    try:
        headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        }
        payload = {
            "model": "openai/gpt-oss-120b",
            "messages": [
                {
                    "role": "system",
                    "content": "You are a helpful AI study assistant. Help the user with their study plans, subjects, and timetables. Keep answers concise and motivating.",
                },
                {"role": "user", "content": user_message},
            ],
        }

        response = requests.post(
            "https://api.groq.com/openai/v1/chat/completions",
            json=payload,
            headers=headers,
        )

        if response.status_code == 200:
            result = response.json()
            reply = result["choices"][0]["message"]["content"]
        else:
            reply = f"Error from AI provider: {response.text}"

    except Exception as e:
        reply = f"An error occurred: {str(e)}"

    return {"reply": reply}
