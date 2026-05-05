from docx import Document

def save_to_word(text_content, output_path):
    """
    Creates a Word document and saves text content to it.
    Requires 'python-docx'.
    """
    try:
        doc = Document()
        doc.add_paragraph(text_content)
        doc.save(output_path)
        print(f"Word document saved to {output_path}")
    except Exception as e:
        print(f"Error saving Word file: {e}")

if __name__ == "__main__":
    # Example usage
    # save_to_word("Hello this is a test document.", "output.docx")
    pass
