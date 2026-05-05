import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score

def train_random_forest(data_dict):
    """
    Trains a Random Forest model on the provided data dictionary.
    Returns the trained model and prints the accuracy.
    """
    try:
        if not data_dict or "X_train" not in data_dict:
            raise ValueError("Input must be a dictionary containing X_train, y_train, etc.")
            
        X_train, y_train = data_dict["X_train"], data_dict["y_train"]
        X_test, y_test = data_dict["X_test"], data_dict["y_test"]
        
        model = RandomForestClassifier(n_estimators=100, random_state=42)
        model.fit(X_train, y_train)
        
        predictions = model.predict(X_test)
        acc = accuracy_score(y_test, predictions)
        
        print(f"Random Forest model trained successfully. Test Accuracy: {acc:.4f}")
        return model
    except Exception as e:
        print(f"Error training Random Forest: {e}")
        return None
