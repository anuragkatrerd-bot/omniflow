from docx import Document

def read_word(file_path):
    """
    Reads a Word document (.docx) and returns the full text.
    Requires 'python-docx' library.
    """
    try:
        doc = Document(file_path)
        full_text = []
        for para in doc.paragraphs:
            full_text.append(para.text)
        return "\n".join(full_text)
    except Exception as e:
        print(f"Error reading Word file: {e}")
        return None

if __name__ == "__main__":
    # Example usage
    # text = read_word("document.docx")
    pass
