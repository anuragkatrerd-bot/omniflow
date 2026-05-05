import pandas as pd

def save_to_excel(data, output_path):
    """
    Saves data to an Excel file (.xlsx).
    Requires 'openpyxl'.
    """
    try:
        df = pd.DataFrame(data)
        df.to_excel(output_path, index=False)
        print(f"Excel file saved to {output_path}")
    except Exception as e:
        print(f"Error saving Excel: {e}")

if __name__ == "__main__":
    # Example usage
    # data = [{"Column1": "Val1", "Column2": "Val2"}]
    # save_to_excel(data, "output.xlsx")
    pass
