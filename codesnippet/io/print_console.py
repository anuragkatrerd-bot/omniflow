def print_to_console(data):
    """
    Prints the incoming data to the terminal console.
    Returns the data unchanged so it can be passed to the next node if needed.
    """
    try:
        print(f"\n[Console Output]: {data}\n")
        return data
    except Exception as e:
        print(f"Print error: {e}")
        return data
