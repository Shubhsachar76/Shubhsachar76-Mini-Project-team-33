from flask import Flask, jsonify
from dotenv import load_dotenv
import os

load_dotenv()

app = Flask(__name__)
@app.route('/')
def home():
    return jsonify({"message": "AI Companion backend running successfully!"})

if __name__=='__main__':
    app.run(debug=True)