import numpy as np

def text_to_binary(text):
    return ''.join(format(ord(c), '08b') for c in text)

def binary_to_text(binary_str):
    chars = [chr(int(binary_str[i:i+8], 2)) for i in range(0, len(binary_str), 8)]
    return ''.join(chars)

def format_state_vector(statevector):
    # Returns a dictionary of states and their probabilities
    probs = np.abs(statevector)**2
    num_qubits = int(np.log2(len(statevector)))
    
    formatted_states = {}
    for i, prob in enumerate(probs):
        if prob > 0.001:  # Filter out extremely small probabilities
            state_bin = format(i, f'0{num_qubits}b')
            formatted_states[state_bin] = prob
            
    return formatted_states

def parse_counts(counts):
    # Simply formats the counts nicely
    total = sum(counts.values())
    return {k: v/total for k, v in counts.items()}
