import pandas as pd
from sklearn.preprocessing import MinMaxScaler

def normalize_numeric_data(df):
    """
    Normalizes numeric columns in a pandas DataFrame to a 0-1 range.
    """
    try:
        if df is None:
            raise ValueError("Input DataFrame is None")
            
        numeric_cols = df.select_dtypes(include=['number']).columns
        if len(numeric_cols) == 0:
            print("No numeric columns found to normalize.")
            return df
            
        scaler = MinMaxScaler()
        normalized_df = df.copy()
        normalized_df[numeric_cols] = scaler.fit_transform(df[numeric_cols])
        
        print(f"Normalized {len(numeric_cols)} numeric columns.")
        return normalized_df
    except Exception as e:
        print(f"Error normalizing data: {e}")
        return df
