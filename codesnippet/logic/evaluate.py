def evaluate_expression(expression="1 + 1"):
    """
    Evaluates a Python math or logic expression.
    DANGEROUS: Uses eval(). Only for trusted inputs in a local environment.
    """
    try:
        # In a real app, use a safe evaluator like ast.literal_eval or sympify
        result = eval(str(expression))
        return result
    except Exception as e:
        print(f"Error evaluating expression: {e}")
        return None
