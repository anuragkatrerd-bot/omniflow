import requests

def make_get_request(url="https://jsonplaceholder.typicode.com/todos/1"):
    """
    Makes a basic HTTP GET request to the specified URL.
    Returns the JSON response or text.
    """
    try:
        url_str = str(url).strip()
        if not url_str.startswith('http'):
            # Default to placeholder if not a valid URL format
            url_str = "https://jsonplaceholder.typicode.com/todos/1"
            
        print(f"Making GET request to: {url_str}")
        response = requests.get(url_str, timeout=10)
        response.raise_for_status()
        
        try:
            return response.json()
        except:
            return response.text
    except Exception as e:
        print(f"Error fetching URL: {e}")
        return None
