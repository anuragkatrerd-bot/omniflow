import tkinter as tk

def create_ui_window(title_data="PyBuilder Desktop App"):
    """
    Initializes a Tkinter window.
    """
    try:
        title_str = str(title_data)
        root = tk.Tk()
        root.title(title_str)
        root.geometry("400x300")
        root.configure(bg="#f4f4f5")
        
        # Add a default label
        title_label = tk.Label(root, text=title_str, font=("Inter", 16, "bold"), bg="#f4f4f5", fg="#18181b", pady=20)
        title_label.pack()
        
        return root
    except Exception as e:
        print(f"Error creating window: {e}")
        return None
