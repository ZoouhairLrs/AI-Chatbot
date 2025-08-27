from flask import Flask, request, jsonify
from flask_cors import CORS


app = Flask(__name__)
CORS(app)


QUESTIONS = {
    "q1": {
        "question": "What are the main causes of climate change?",
        "keywords": [
            "carbon",
            "emissions",
            "fossil fuels",
            "greenhouse",
            "deforestation",
        ],
    },
    "q2": {
        "question": "What are the benefits of AI in education?",
        "keywords": [
            "personalization",
            "automation",
            "engagement",
            "adaptive",
            "feedback",
        ],
    },
}


def score_answer(user_answer: str, keywords: list[str]) -> tuple[int, str]:
    if not user_answer:
        return 0, "Try to provide a brief explanation using key terms."

    normalized_answer = user_answer.lower()
    hits = 0
    matched = []
    for word in keywords:
        if word.lower() in normalized_answer:
            hits += 1
            matched.append(word)

    # Cap the score at 5
    score = min(hits, 5)

    if score == 0:
        feedback = "Consider mentioning concepts like: " + ", ".join(keywords[:3]) + "."
    elif score < 3:
        feedback = (
            f"Good start! You referenced {', '.join(matched)}. Try to also include: "
            + ", ".join([k for k in keywords if k not in matched])
            + "."
        )
    elif score < 5:
        feedback = (
            f"Nice! You covered {', '.join(matched)}. Add one or two more ideas for a perfect score."
        )
    else:
        feedback = "Excellent coverage of the key ideas!"

    return score, feedback


@app.route("/ask", methods=["POST"])
def ask():
    try:
        data = request.get_json(force=True) or {}
        question_id = data.get("question_id")
        answer = data.get("answer", "")

        if question_id not in QUESTIONS:
            return (
                jsonify({
                    "error": "Invalid question_id",
                }),
                400,
            )

        question_obj = QUESTIONS[question_id]
        score, feedback = score_answer(answer, question_obj["keywords"])

        response = {
            "question": question_obj["question"],
            "answer": answer,
            "score": score,
            "feedback": feedback,
        }
        return jsonify(response)
    except Exception as exc:  # pragma: no cover - simple demo handler
        return jsonify({"error": str(exc)}), 500


if __name__ == "__main__":
    # Run the development server
    app.run(host="0.0.0.0", port=5000, debug=True)


