import pandas as pd

def drop_missing_values(df):
    """
    Drops rows with missing values from a pandas DataFrame.
    """
    try:
        if df is None:
            raise ValueError("Input DataFrame is None")
        
        initial_len = len(df)
        cleaned_df = df.dropna()
        final_len = len(cleaned_df)
        
        print(f"Dropped {initial_len - final_len} rows with missing values.")
        return cleaned_df
    except Exception as e:
        print(f"Error dropping missing values: {e}")
        return df
