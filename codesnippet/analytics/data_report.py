import pandas as pd

def generate_report(df):
    """
    Generates a simple summary report of the dataset.
    """
    try:
        if df is None:
            raise ValueError("Input DataFrame is None")
            
        print("=== Data Summary Report ===")
        print(f"Total Rows: {len(df)}")
        print(f"Total Columns: {len(df.columns)}")
        print("\nColumn Data Types:")
        print(df.dtypes)
        print("\nMissing Values:")
        print(df.isnull().sum())
        print("===========================")
        
        return df
    except Exception as e:
        print(f"Error generating report: {e}")
        return df
