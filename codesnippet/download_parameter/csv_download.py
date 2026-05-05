import pandas as pd

def save_to_csv(data, output_path):
    """
    Saves a dictionary or list of dicts to a CSV file.
    """
    try:
        df = pd.DataFrame(data)
        df.to_csv(output_path, index=False)
        print(f"File saved to {output_path}")
    except Exception as e:
        print(f"Error saving CSV: {e}")

if __name__ == "__main__":
    # Example usage
    # data = [{"name": "Alice", "age": 25}, {"name": "Bob", "age": 30}]
    # save_to_csv(data, "output.csv")
    pass
