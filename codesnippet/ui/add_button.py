import tkinter as tk

def add_ui_button(root):
    """
    Adds a generic button to the Tkinter window.
    """
    try:
        if not isinstance(root, tk.Tk):
            print("Warning: Input to add_button must be a Tkinter window.")
            return root
            
        def on_click():
            print("Button clicked!")
            
        btn = tk.Button(root, text="Click Me", command=on_click, 
                        bg="#000000", fg="#ffffff", font=("Inter", 10), 
                        padx=10, pady=5, relief="flat", cursor="hand2")
        btn.pack(pady=10)
        
        return root
    except Exception as e:
        print(f"Error adding button: {e}")
        return root
