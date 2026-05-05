from pptx import Presentation

def save_to_ppt(slides_content, output_path):
    """
    Creates a PPT and adds slides with content.
    'slides_content' should be a list of strings.
    Requires 'python-pptx'.
    """
    try:
        prs = Presentation()
        for content in slides_content:
            slide_layout = prs.slide_layouts[1]  # Bullet point layout
            slide = prs.slides.add_slide(slide_layout)
            title = slide.shapes.title
            body = slide.placeholders[1]
            title.text = "Slide Title"
            body.text = content
        
        prs.save(output_path)
        print(f"PPT saved to {output_path}")
    except Exception as e:
        print(f"Error saving PPT: {e}")

if __name__ == "__main__":
    # Example usage
    # save_to_ppt(["Content for Slide 1", "Content for Slide 2"], "output.pptx")
    pass
