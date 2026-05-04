from flask import Flask, jsonify
from flask_cors import CORS
import json
import os

app = Flask(__name__)
CORS(app)

DATA_DIR = os.path.dirname(os.path.abspath(__file__))


def load_json(filename):
    with open(os.path.join(DATA_DIR, filename), "r", encoding="utf-8") as f:
        return json.load(f)


@app.route("/api/groups")
def get_groups():
    return jsonify(load_json("groups.json"))


@app.route("/api/students")
def get_students():
    return jsonify(load_json("students.json"))


@app.route("/api/students/<student_id>")
def get_student(student_id):
    students = load_json("students.json")
    student = next((s for s in students if s["student_id"] == student_id), None)
    if student is None:
        return jsonify({"error": "Student not found"}), 404
    return jsonify(student)


if __name__ == "__main__":
    app.run(debug=True, port=5000)
