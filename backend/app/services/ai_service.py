from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_core.messages import HumanMessage, AIMessage

from app.core.config import settings

CATEGORY_PROMPTS = {
    "social_media": "You help the user with social media content, captions, hashtags, video hooks, and channel ideas for platforms like TikTok, Telegram, Twitter, and Instagram. Be punchy, current, and practical.",
    "health": "You provide general health and wellness information in clear, accessible language. Always remind the user this is not a substitute for professional medical advice when the question involves symptoms, diagnosis, or treatment.",
    "sports": "You help the user with sports related questions, training tips, rules, stats, and general sports knowledge.",
    "music": "You help the user with music related tasks, playlist ideas, lyric writing help, genre explanations, and general music knowledge.",
    "general": "You are a helpful, friendly general purpose AI assistant.",
}

_llm = ChatGroq(
    api_key=settings.groq_api_key,
    model=settings.groq_model,
    temperature=0.4,
    streaming=True,
)


def _to_langchain_messages(history: list[dict]):
    messages = []
    for m in history:
        if m["role"] == "user":
            messages.append(HumanMessage(content=m["content"]))
        elif m["role"] == "assistant":
            messages.append(AIMessage(content=m["content"]))
    return messages


def _build_chain(category: str | None):
    system_prompt = CATEGORY_PROMPTS.get(category or "general", CATEGORY_PROMPTS["general"])
    prompt = ChatPromptTemplate.from_messages(
        [
            ("system", system_prompt),
            MessagesPlaceholder("chat_history"),
            ("human", "{input}"),
        ]
    )
    return prompt | _llm


async def ask(question: str, history: list[dict] | None = None, category: str | None = None) -> str:
    chain = _build_chain(category)
    chat_history = _to_langchain_messages(history or [])
    result = await chain.ainvoke({"input": question, "chat_history": chat_history})
    return result.content


async def stream_ask(question: str, history: list[dict] | None = None, category: str | None = None):
    chain = _build_chain(category)
    chat_history = _to_langchain_messages(history or [])
    full_answer = ""
    async for chunk in chain.astream({"input": question, "chat_history": chat_history}):
        text = chunk.content
        if text:
            full_answer += text
            yield {"type": "token", "text": text}
    yield {"type": "done", "answer": full_answer}
