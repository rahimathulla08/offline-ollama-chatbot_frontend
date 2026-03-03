import tkinter as tk
from tkinter import filedialog, messagebox
from main import handle_text_input, handle_image_input, handle_video_input

# GUI Window
def create_gui():
    window = tk.Tk()
    window.title("Offline AI Chatbot")
    window.geometry("600x400")
    window.configure(bg="#f0f0f0")

    # Text Input
    text_label = tk.Label(window, text="Enter Text:", font=("Helvetica", 12))
    text_label.pack()
    
    text_entry = tk.Entry(window, width=60)
    text_entry.pack()

    def process_text():
        input_text = text_entry.get()
        result = handle_text_input(input_text)
        messagebox.showinfo("Response", result)

    text_button = tk.Button(window, text="Chat", command=process_text, bg="#4CAF50", fg="white")
    text_button.pack(pady=5)

    # Image Input
    def select_image():
        file_path = filedialog.askopenfilename(filetypes=[("Image Files", "*.png;*.jpg;*.jpeg")])
        if file_path:
            result = handle_image_input(file_path)
            messagebox.showinfo("Image Classification", result)

    image_button = tk.Button(window, text="Select Image", command=select_image, bg="#2196F3", fg="white")
    image_button.pack(pady=5)

    # Video Input
    def select_video():
        file_path = filedialog.askopenfilename(filetypes=[("Video Files", "*.mp4;*.avi")])
        if file_path:
            result = handle_video_input(file_path)
            messagebox.showinfo("Video Analysis", result)

    video_button = tk.Button(window, text="Select Video", command=select_video, bg="#FF5722", fg="white")
    video_button.pack(pady=5)

    window.mainloop()

if __name__ == "__main__":
    create_gui()
