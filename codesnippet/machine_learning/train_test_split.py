import pandas as pd
from sklearn.model_selection import train_test_split

def split_data(df):
    """
    Splits a DataFrame into training and testing sets (80/20).
    Assumes the last column is the target variable.
    Returns a dictionary with X_train, X_test, y_train, y_test.
    """
    try:
        if df is None or len(df) == 0:
            raise ValueError("Input DataFrame is empty or None")
            
        X = df.iloc[:, :-1]
        y = df.iloc[:, -1]
        
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
        print(f"Split data into {len(X_train)} training and {len(X_test)} testing samples.")
        
        return {
            "X_train": X_train,
            "X_test": X_test,
            "y_train": y_train,
            "y_test": y_test
        }
    except Exception as e:
        print(f"Error splitting data: {e}")
        return None
