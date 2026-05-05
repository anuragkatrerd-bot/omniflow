from pptx import Presentation

def read_ppt(file_path):
    """
    Reads a PowerPoint presentation (.pptx) and extracts text from slides.
    Requires 'python-pptx' library.
    """
    try:
        prs = Presentation(file_path)
        text_runs = []
        for slide in prs.slides:
            for shape in slide.shapes:
                if hasattr(shape, "text"):
                    text_runs.append(shape.text)
        return "\n".join(text_runs)
    except Exception as e:
        print(f"Error reading PPT: {e}")
        return None

if __name__ == "__main__":
    # Example usage
    # content = read_ppt("presentation.pptx")
    pass
