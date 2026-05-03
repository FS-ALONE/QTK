def apply_noise_to_probabilities(probabilities, noise_level_percent):
    """
    Applies mathematical depolarizing noise to an ideal probability distribution.
    noise_level_percent: 0 to 100
    """
    if noise_level_percent <= 0:
        return probabilities
        
    p = noise_level_percent / 100.0
    num_states = len(probabilities)
    
    noisy_probs = {}
    for state, prob in probabilities.items():
        # Depolarizing channel: (1-p) * ideal + p * (1/d)
        noisy_probs[state] = (1 - p) * prob + p * (1.0 / num_states)
        
    # Re-normalize to ensure sum is exactly 1.0
    total = sum(noisy_probs.values())
    return {k: round(v / total, 4) for k, v in noisy_probs.items()}
