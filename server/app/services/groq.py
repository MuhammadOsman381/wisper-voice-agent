from langchain_groq import ChatGroq
import os 

llm = ChatGroq(
    model="meta-llama/llama-4-scout-17b-16e-instruct",
    temperature=0,
    api_key=os.environ.get("GROQ_API_KEY"),
)

def chat_with_groq(text):
    messages = [
        ("system", "You are an assistant answering user queries."),
        ("human", text),
    ]
    response = llm.invoke(text)
    return response.content