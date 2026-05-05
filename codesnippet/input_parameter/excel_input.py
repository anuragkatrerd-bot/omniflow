import pandas as pd

def read_excel(file_path, sheet_name=0):
    """
    Reads an Excel file (.xlsx, .xls) using pandas.
    Requires 'openpyxl' for .xlsx or 'xlrd' for .xls.
    """
    try:
        df = pd.read_excel(file_path, sheet_name=sheet_name)
        print(f"Successfully read Excel: {file_path}")
        return df
    except Exception as e:
        print(f"Error reading Excel: {e}")
        return None

if __name__ == "__main__":
    # Example usage
    # data = read_excel("data.xlsx")
    pass
