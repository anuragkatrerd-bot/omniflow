def get_user_input(prompt_text="Enter a value: "):
    """
    Halts execution to ask the user for CLI input.
    """
    try:
        user_val = input(prompt_text)
        return user_val
    except Exception as e:
        print(f"Input error: {e}")
        return None
