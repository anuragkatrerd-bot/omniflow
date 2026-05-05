import tkinter as tk

def run_desktop_app(root):
    """
    Starts the mainloop for the Tkinter window.
    This should be the last node in a UI pipeline.
    """
    try:
        if isinstance(root, tk.Tk):
            print("Launching Desktop Application...")
            root.mainloop()
        else:
            print("Warning: Input to run_app must be a Tkinter window.")
    except Exception as e:
        print(f"Error running app: {e}")
