from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import os
import traceback

from teleportation import (
    run_basic_teleportation,
    run_multi_qubit_teleportation,
    run_quantum_communication,
    run_network_teleportation,
    run_entanglement_visualization,
    run_qkd_bb84
)

app = Flask(__name__, static_folder='../frontend')
CORS(app)

@app.route('/')
def serve_index():
    return send_from_directory(app.static_folder, 'index.html')

@app.route('/<path:path>')
def serve_static(path):
    return send_from_directory(app.static_folder, path)

@app.route('/api/teleport/basic', methods=['POST'])
def basic_teleport():
    try:
        data = request.json
        initial_state = data.get('initial_state', '0')
        noise_level = data.get('noise_level', 0)
        result = run_basic_teleportation(initial_state, noise_level)
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e), "trace": traceback.format_exc()}), 500

@app.route('/api/teleport/multi', methods=['POST'])
def multi_teleport():
    try:
        data = request.json
        num_qubits = data.get('num_qubits', 2)
        noise_level = data.get('noise_level', 0)
        result = run_multi_qubit_teleportation(num_qubits, noise_level)
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e), "trace": traceback.format_exc()}), 500

@app.route('/api/teleport/communication', methods=['POST'])
def communication_teleport():
    try:
        data = request.json
        message = data.get('message', 'hi')
        result = run_quantum_communication(message)
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e), "trace": traceback.format_exc()}), 500

@app.route('/api/teleport/network', methods=['POST'])
def network_teleport():
    try:
        result = run_network_teleportation()
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e), "trace": traceback.format_exc()}), 500

@app.route('/api/teleport/qkd', methods=['POST'])
def qkd_bb84():
    try:
        data = request.json
        num_bits = data.get('num_bits', 20)
        eavesdropper = data.get('eavesdropper', False)
        result = run_qkd_bb84(num_bits, eavesdropper)
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e), "trace": traceback.format_exc()}), 500

@app.route('/api/teleport/entanglement', methods=['POST'])
def entanglement_viz():
    try:
        data = request.json
        state = data.get('state', 'phi_plus')
        result = run_entanglement_visualization(state)
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e), "trace": traceback.format_exc()}), 500

if __name__ == '__main__':
    print("Starting Quantum Teleportation Server on port 5001...")
    app.run(debug=True, port=5001)
