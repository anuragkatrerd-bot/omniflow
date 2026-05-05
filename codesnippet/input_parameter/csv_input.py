import pandas as pd

def read_csv(file_path):
    """
    Reads a CSV file using pandas and returns a DataFrame.
    """
    try:
        df = pd.read_csv(file_path)
        print(f"Successfully read CSV: {file_path}")
        return df
    except Exception as e:
        print(f"Error reading CSV: {e}")
        return None

if __name__ == "__main__":
    # Example usage
    # data = read_csv("data.csv")
    pass
