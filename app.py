import os
import json
from dotenv import load_dotenv

load_dotenv()
import sqlite3
import zipfile
import io
from flask import Flask, render_template, request, jsonify, send_file, send_from_directory, redirect, url_for
from flask_sqlalchemy import SQLAlchemy
from flask_login import LoginManager, UserMixin, login_user, login_required, logout_user, current_user
from werkzeug.security import generate_password_hash, check_password_hash
import requests

app = Flask(__name__, template_folder='frontend', static_folder='frontend', static_url_path='')
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'dev-fallback-key')
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///omniflow.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)
login_manager = LoginManager(app)
login_manager.login_view = 'login'

# --- Enterprise Database Models ---
class User(UserMixin, db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    password = db.Column(db.String(120), nullable=False)
    projects = db.relationship('Project', backref='author', lazy=True)

class Project(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    state = db.Column(db.Text, nullable=False) # JSON State
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    created_at = db.Column(db.DateTime, server_default=db.func.now())

@login_manager.user_loader
def load_user(user_id):
    return User.query.get(int(user_id))

# --- Core Routes ---
@app.route('/')
def index():
    return render_template('index.html')

@app.route('/register', methods=['POST'])
def register():
    data = request.json
    if User.query.filter_by(username=data['username']).first():
        return jsonify({"error": "Username already exists"}), 400
    
    hashed_pw = generate_password_hash(data['password'])
    new_user = User(username=data['username'], password=hashed_pw)
    db.session.add(new_user)
    db.session.commit()
    return jsonify({"message": "User registered successfully"})

@app.route('/login', methods=['POST'])
def login():
    data = request.json
    user = User.query.filter_by(username=data['username']).first()
    if user and check_password_hash(user.password, data['password']):
        login_user(user)
        return jsonify({"message": "Logged in", "username": user.username})
    return jsonify({"error": "Invalid credentials"}), 401

@app.route('/logout')
@login_required
def logout():
    logout_user()
    return redirect(url_for('index'))

@app.route('/user_status')
def user_status():
    if current_user.is_authenticated:
        return jsonify({"logged_in": True, "username": current_user.username})
    return jsonify({"logged_in": False})

@app.route('/favicon.ico')
def favicon():
    return '', 204 # No Content to suppress the browser's 404

# --- Project Routes ---
@app.route('/projects', methods=['GET', 'POST'])
@login_required
def manage_projects():
    if request.method == 'POST':
        data = request.json
        project_id = data.get('id')
        if project_id:
            project = Project.query.get(project_id)
            if project and project.user_id == current_user.id:
                project.name = data['name']
                project.state = json.dumps(data['state'])
                db.session.commit()
                return jsonify({"message": "Project updated", "id": project.id})
        
        new_project = Project(name=data['name'], state=json.dumps(data['state']), user_id=current_user.id)
        db.session.add(new_project)
        db.session.commit()
        return jsonify({"message": "Project created", "id": new_project.id})
    
    projects = Project.query.filter_by(user_id=current_user.id).all()
    return jsonify([{"id": p.id, "name": p.name, "created_at": p.created_at.strftime("%Y-%m-%d %H:%M")} for p in projects])

@app.route('/project/<int:id>', methods=['GET', 'DELETE'])
@login_required
def handle_project(id):
    project = Project.query.get_or_404(id)
    if project.user_id != current_user.id:
        return jsonify({"error": "Unauthorized"}), 403
    
    if request.method == 'DELETE':
        db.session.delete(project)
        db.session.commit()
        return jsonify({"message": "Project deleted"})
    
    return jsonify({"id": project.id, "name": project.name, "state": json.loads(project.state)})

# --- AI Orchestration Route ---
@app.route('/ai_build', methods=['POST'])
def ai_build():
    prompt = request.json.get('prompt')
    
    # GROQ API Configuration
    GROQ_API_KEY = os.environ.get('GROQ_API_KEY')
    if not GROQ_API_KEY:
        return jsonify({"error": "GROQ_API_KEY not configured"}), 500
    
    system_prompt = """
    You are OmniFlow, an autonomous visual programming assistant.
    You build pipelines for Python, HTML, SQL, and C.
    
    USER REQUIREMENT: {prompt}
    
    Available Blocks in Registry:
    - csv_input (Python)
    - excel_input (Python)
    - drop_nulls (Python)
    - html_template (HTML)
    - sql_select (SQL)
    - c_print (C)
    
    STRICT RULES:
    1. NO EMOJIS in output.
    2. Respond ONLY with a JSON object.
    3. If you need a new block, invent it with "language": "python|html|sql|c".
    
    JSON Format:
    {{
        "message": "AI Engineering Plan...",
        "pipeline": {{
            "nodes": [ {{ "id": "n1", "name": "Block Name", "type": "input|process|download", "file": "path/to/file.ext", "func": "func_name", "language": "python", "category": "Category", "x": 100, "y": 100 }} ],
            "connections": [ {{ "from": "n1", "to": "n2" }} ]
        }}
    }}
    """
    
    try:
        response = requests.post(
            "https://api.groq.com/openai/v1/chat/completions",
            headers={"Authorization": f"Bearer {GROQ_API_KEY}"},
            json={
                "model": "llama-3.3-70b-versatile",
                "messages": [
                    {"role": "system", "content": system_prompt.format(prompt=prompt)},
                    {"role": "user", "content": prompt}
                ],
                "response_format": {"type": "json_object"}
            }
        )
        return jsonify(response.json()['choices'][0]['message']['content'])
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/export', methods=['POST'])
def export_project():
    data = request.json
    code = data.get('code', '')
    files = data.get('files', [])
    
    memory_file = io.BytesIO()
    with zipfile.ZipFile(memory_file, 'w') as zf:
        zf.writestr('main.py', code)
        # Add a README
        zf.writestr('README.txt', "OmniFlow Exported Project\nRun main.py to execute the pipeline.")
        
    memory_file.seek(0)
    return send_file(memory_file, download_name='omniflow_project.zip', as_attachment=True)

# Static file routing for registry and snippets
@app.route('/codesnippet/<path:path>')
def serve_snippets(path):
    return send_from_directory('codesnippet', path)

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True, port=5001)
