def add_values(*args):
    """
    Adds all input arguments together.
    Converts to float if possible to handle numbers represented as strings.
    """
    try:
        total = 0
        for val in args:
            try:
                total += float(val)
            except (ValueError, TypeError):
                # If it's a string that can't be a float, try concatenating
                if isinstance(total, int) and total == 0:
                    total = ""
                total += str(val)
        return total
    except Exception as e:
        print(f"Error in Add block: {e}")
        return None
